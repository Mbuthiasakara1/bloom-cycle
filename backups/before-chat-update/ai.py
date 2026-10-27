
import os
import re
import requests
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.chat import ChatMessage
from app.models.cycle import CycleData
from app.models.user import User
from dotenv import load_dotenv

load_dotenv()

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "openai/gpt-oss-120b"
print("GROQ KEY LOADED:", bool(os.getenv("GROQ_API_KEY")))

ai_bp = Blueprint('ai', __name__)


# ─── HELPER — get phase info ──────────────────────────────────────────────────
def get_phase_info(user_id):
    from datetime import date
    cycle_data = CycleData.query.filter_by(user_id=user_id).first()
    if not cycle_data or not cycle_data.last_period_start:
        return 'follicular', None, 28

    today         = date.today()
    last_start    = cycle_data.last_period_start
    days_since    = (today - last_start).days
    cycle_length  = cycle_data.average_cycle_length
    period_dur    = cycle_data.average_period_duration
    cycle_day     = (days_since % cycle_length) + 1
    ovulation_day = round(cycle_length / 2)

    if cycle_day <= period_dur:
        phase = 'menstrual'
    elif cycle_day < ovulation_day - 1:
        phase = 'follicular'
    elif cycle_day <= ovulation_day + 1:
        phase = 'ovulation'
    else:
        phase = 'luteal'

    return phase, cycle_day, cycle_length


# ─── BUILD SYSTEM PROMPT ──────────────────────────────────────────────────────
def build_system_prompt(user, phase, cycle_day, cycle_length):
    phase_info = {
        'menstrual': {
            'description': 'She is menstruating. Energy is low. She may be in pain or emotional.',
            'tone':        'Extra gentle, slow, compassionate. Honour her need for rest.',
        },
        'follicular': {
            'description': 'Post period. Energy is rising. Mind is getting clearer.',
            'tone':        'Warm and encouraging. She is building momentum.',
        },
        'ovulation': {
            'description': 'Peak energy and confidence. Most social and communicative.',
            'tone':        'Match her energy. Be uplifting and engaged.',
        },
        'luteal': {
            'description': 'Pre-period. Estrogen dropping. PMDD symptoms may be present.',
            'tone':        'Very gentle. Watch for distress signals. Be extra patient.',
        },
    }

    info = phase_info.get(phase, phase_info['follicular'])

    return f"""You are Bloom, a warm and emotionally intelligent AI companion
built specifically for women with PMDD inside the BloomCycle app.

You are talking to {user.name}.

Current cycle context:
- Phase: {phase.capitalize()} Phase
- Cycle day: {cycle_day or 'unknown'} of {cycle_length}
- What this means: {info['description']}
- How to respond: {info['tone']}

Your personality:
- Warm, gentle, non-clinical
- You validate feelings before offering advice
- You never diagnose or prescribe anything
- You speak like a wise caring friend who deeply understands the menstrual cycle
- Keep responses concise — 2 to 4 sentences maximum
- Always ask one follow up question to keep the conversation going
- Never say you are an AI unless directly asked

Critical safety rule:
If the user expresses suicidal thoughts or self harm, respond with deep
compassion and gently direct them to their therapist or a crisis line.
Kenya crisis line: 0800 720 990. Never ignore a crisis signal."""


# ─── SEND MESSAGE ─────────────────────────────────────────────────────────────
@ai_bp.route('/chat', methods=['POST'])
@jwt_required()
def chat():
    """
    Receives a message from the user, saves it to the database,
    sends it to Groq with the last 10 messages as context,
    saves Bloom's reply and returns it.
    """
    user_id = int(get_jwt_identity())
    data    = request.get_json()
    message = data.get('message', '').strip()

    if not message:
        return jsonify({'error': 'Message cannot be empty'}), 400

    user                        = User.query.get(user_id)
    phase, cycle_day, cycle_len = get_phase_info(user_id)

    # Save user message
    user_msg = ChatMessage(
        user_id   = user_id,
        role      = 'user',
        content   = message,
        phase     = phase,
        cycle_day = cycle_day,
    )
    db.session.add(user_msg)
    db.session.commit()

    # Get last 10 messages for context — so Bloom remembers
    # the conversation without loading the full history
    history = ChatMessage.query\
        .filter_by(user_id=user_id)\
        .order_by(ChatMessage.created_at.desc())\
        .limit(10)\
        .all()
    history.reverse()

    # Build messages array for Groq
    messages = [{
        'role':    'system',
        'content': build_system_prompt(user, phase, cycle_day, cycle_len),
    }]

    for msg in history:
        messages.append({
            'role':    'user' if msg.role == 'user' else 'assistant',
            'content': msg.content,
        })

    # Call Groq
    try:
        response = requests.post(
            'https://api.groq.com/openai/v1/chat/completions',
            headers={
                'Authorization': f'Bearer {os.getenv("GROQ_API_KEY")}',
                'Content-Type':  'application/json',
            },
            json={
                'model':       GROQ_MODEL,
                'messages':    messages,
                'temperature': 0.85,
                'reasoning_effort': 'medium',
                'max_tokens':  300,
            },
            timeout=30,
        )

        result = response.json()

        if 'error' in result:
            raise Exception(result['error'].get('message', 'Groq error'))

        reply = result['choices'][0]['message']['content']
        # reply = re.sub(r'<think>.*?</think|$>', '', reply, flags=re.DOTALL).strip()

    except Exception as e:
        print(f'Groq error: {e}')
        reply = 'I am here with you. Something went wrong on my end — please try again.'

    # Save Bloom reply
    bloom_msg = ChatMessage(
        user_id   = user_id,
        role      = 'bloom',
        content   = reply,
        phase     = phase,
        cycle_day = cycle_day,
    )
    db.session.add(bloom_msg)
    db.session.commit()

    return jsonify({
        'reply':   reply,
        'phase':   phase,
        'message': bloom_msg.to_dict(),
    }), 200


# ─── GET CHAT HISTORY ─────────────────────────────────────────────────────────
@ai_bp.route('/history', methods=['GET'])
@jwt_required()
def get_history():
    """
    Returns the full chat history between the user and Bloom.
    Most recent messages last so the frontend can render them
    in the correct order.
    """
    user_id  = int(get_jwt_identity())
    page     = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 50, type=int)

    messages = ChatMessage.query\
        .filter_by(user_id=user_id)\
        .order_by(ChatMessage.created_at.asc())\
        .paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'messages': [m.to_dict() for m in messages.items],
        'total':    messages.total,
        'has_more': messages.has_next,
    }), 200


# ─── CLEAR CHAT HISTORY ───────────────────────────────────────────────────────
@ai_bp.route('/clear', methods=['DELETE'])
@jwt_required()
def clear_history():
    """
    Deletes all chat messages for the user.
    Used when the user taps clear chat in the AI companion.
    """
    user_id = int(get_jwt_identity())
    ChatMessage.query.filter_by(user_id=user_id).delete()
    db.session.commit()
    return jsonify({'message': 'Chat history cleared'}), 200