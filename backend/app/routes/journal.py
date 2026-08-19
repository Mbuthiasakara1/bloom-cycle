from datetime import date
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.journal import JournalEntry
from app.models.cycle import CycleData
from app.models.period_log import PeriodLog

journal_bp = Blueprint('journal', __name__)


# ─── HELPER — get phase for today ─────────────────────────────────────────────
def get_current_phase_info(user_id):
    """
    Gets the user's current phase and cycle day
    to attach to journal entries automatically.
    """
    cycle_data = CycleData.query.filter_by(user_id=user_id).first()
    if not cycle_data or not cycle_data.last_period_start:
        return None, None

    today = date.today()
    last_start = cycle_data.last_period_start
    days_since = (today - last_start).days
    cycle_length = cycle_data.average_cycle_length
    period_duration = cycle_data.average_period_duration

    cycle_day = (days_since % cycle_length) + 1
    ovulation_day = round(cycle_length / 2)

    if cycle_day <= period_duration:
        phase = 'menstrual'
    elif cycle_day < ovulation_day - 1:
        phase = 'follicular'
    elif cycle_day <= ovulation_day + 1:
        phase = 'ovulation'
    else:
        phase = 'luteal'

    return phase, cycle_day


# ─── SAVE OR UPDATE TODAY'S ENTRY ─────────────────────────────────────────────
@journal_bp.route('/save', methods=['POST'])
@jwt_required()
def save_entry():
    """
    Saves today's journal entry.
    If an entry already exists for today it updates it
    so the user can come back and write more without
    creating duplicates.
    """
    user_id = get_jwt_identity()
    data    = request.get_json()

    note      = data.get('note', '').strip()
    font_size = data.get('font_size', 'medium')
    today     = date.today()

    if not note:
        return jsonify({'error': 'Note cannot be empty'}), 400

    if font_size not in ['small', 'medium', 'large']:
        font_size = 'medium'

    # Get current phase automatically
    phase, cycle_day = get_current_phase_info(user_id)

    # Check if entry already exists for today
    existing = JournalEntry.query.filter_by(
        user_id = user_id,
        date    = today,
    ).first()

    if existing:
        # Update existing entry
        existing.note      = note
        existing.font_size = font_size
        if phase:
            existing.phase     = phase
            existing.cycle_day = cycle_day
        db.session.commit()

        return jsonify({
            'message': 'Entry updated',
            'entry':   existing.to_dict(),
        }), 200

    else:
        # Create new entry
        entry = JournalEntry(
            user_id   = user_id,
            date      = today,
            note      = note,
            font_size = font_size,
            phase     = phase,
            cycle_day = cycle_day,
        )
        db.session.add(entry)
        db.session.commit()

        return jsonify({
            'message': 'Entry saved',
            'entry':   entry.to_dict(),
        }), 201


# ─── GET TODAY'S ENTRY ────────────────────────────────────────────────────────
@journal_bp.route('/today', methods=['GET'])
@jwt_required()
def get_today():
    """
    Returns today's journal entry if it exists.
    The frontend uses this to pre-fill the writing area
    when the user opens the journal — so they never lose
    what they already wrote.
    """
    user_id = get_jwt_identity()
    today   = date.today()

    entry = JournalEntry.query.filter_by(
        user_id = user_id,
        date    = today,
    ).first()

    if not entry:
        return jsonify({
            'entry':   None,
            'message': 'No entry yet for today',
        }), 200

    return jsonify({'entry': entry.to_dict()}), 200


# ─── GET HISTORY ──────────────────────────────────────────────────────────────
@journal_bp.route('/history', methods=['GET'])
@jwt_required()
def get_history():
    """
    Returns all past journal entries, most recent first.
    Supports pagination so we do not load hundreds of
    entries at once.

    Example: GET /api/journal/history?page=1&per_page=20
    """
    user_id  = get_jwt_identity()
    page     = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)

    # Limit per_page to 50 max
    per_page = min(per_page, 50)

    entries = JournalEntry.query\
        .filter_by(user_id=user_id)\
        .order_by(JournalEntry.date.desc())\
        .paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'entries':    [e.to_dict() for e in entries.items],
        'total':      entries.total,
        'page':       page,
        'per_page':   per_page,
        'has_more':   entries.has_next,
    }), 200


# ─── GET ENTRY BY DATE ────────────────────────────────────────────────────────
@journal_bp.route('/entry', methods=['GET'])
@jwt_required()
def get_entry_by_date():
    """
    Returns a single journal entry for a specific date.
    Example: GET /api/journal/entry?date=2026-08-19
    """
    user_id     = get_jwt_identity()
    date_param  = request.args.get('date')

    if not date_param:
        return jsonify({'error': 'date parameter is required'}), 400

    try:
        target_date = date.fromisoformat(date_param)
    except ValueError:
        return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400

    entry = JournalEntry.query.filter_by(
        user_id = user_id,
        date    = target_date,
    ).first()

    if not entry:
        return jsonify({
            'entry':   None,
            'message': f'No entry found for {date_param}',
        }), 200

    return jsonify({'entry': entry.to_dict()}), 200


# ─── DELETE ENTRY ─────────────────────────────────────────────────────────────
@journal_bp.route('/entry/<int:entry_id>', methods=['DELETE'])
@jwt_required()
def delete_entry(entry_id):
    """
    Deletes a journal entry by ID.
    Only the owner can delete their own entries.
    """
    user_id = get_jwt_identity()

    entry = JournalEntry.query.filter_by(
        id      = entry_id,
        user_id = user_id,
    ).first()

    if not entry:
        return jsonify({'error': 'Entry not found'}), 404

    db.session.delete(entry)
    db.session.commit()

    return jsonify({'message': 'Entry deleted'}), 200