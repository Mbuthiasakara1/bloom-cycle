from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.schedule import ScheduleItem

schedule_bp = Blueprint('schedule', __name__)


# ─── GET ALL ITEMS ────────────────────────────────────────────────────────────
@schedule_bp.route('/', methods=['GET'])
@jwt_required()
def get_schedule():
    user_id = get_jwt_identity()
    items   = ScheduleItem.query\
        .filter_by(user_id=user_id)\
        .order_by(ScheduleItem.order, ScheduleItem.time)\
        .all()
    return jsonify({
        'schedule': [item.to_dict() for item in items],
        'total':    len(items),
    }), 200


# ─── ADD ITEM ─────────────────────────────────────────────────────────────────
@schedule_bp.route('/', methods=['POST'])
@jwt_required()
def add_item():
    user_id  = get_jwt_identity()
    data     = request.get_json()

    time     = data.get('time', '').strip()
    activity = data.get('activity', '').strip()
    category = data.get('category', 'Personal')

    if not time:
        return jsonify({'error': 'Time is required'}), 400

    if not activity:
        return jsonify({'error': 'Activity is required'}), 400

    try:
        datetime.strptime(time, '%H:%M')
    except ValueError:
        return jsonify({'error': 'Time must be in HH:MM format e.g. 06:30'}), 400

    valid_categories = ['Morning', 'Movement', 'Work', 'Personal', 'Evening']
    if category not in valid_categories:
        category = 'Personal'

    last_item = ScheduleItem.query\
        .filter_by(user_id=user_id)\
        .order_by(ScheduleItem.order.desc())\
        .first()

    order = (last_item.order + 1) if last_item else 0

    item = ScheduleItem(
        user_id  = user_id,
        time     = time,
        activity = activity,
        category = category,
        order    = order,
    )
    db.session.add(item)
    db.session.commit()

    return jsonify({
        'message': 'Schedule item added',
        'item':    item.to_dict(),
    }), 201


# ─── UPDATE ITEM ──────────────────────────────────────────────────────────────
@schedule_bp.route('/<int:item_id>', methods=['PUT'])
@jwt_required()
def update_item(item_id):
    user_id = get_jwt_identity()
    data    = request.get_json()

    item = ScheduleItem.query.filter_by(
        id      = item_id,
        user_id = user_id,
    ).first()

    if not item:
        return jsonify({'error': 'Item not found'}), 404

    if 'time' in data:
        try:
            datetime.strptime(data['time'], '%H:%M')
            item.time = data['time']
        except ValueError:
            return jsonify({'error': 'Time must be in HH:MM format'}), 400

    if 'activity' in data:
        if not data['activity'].strip():
            return jsonify({'error': 'Activity cannot be empty'}), 400
        item.activity = data['activity'].strip()

    if 'category' in data:
        item.category = data['category']

    db.session.commit()

    return jsonify({
        'message': 'Item updated',
        'item':    item.to_dict(),
    }), 200


# ─── REORDER ──────────────────────────────────────────────────────────────────
@schedule_bp.route('/reorder', methods=['PUT'])
@jwt_required()
def reorder_items():
    user_id   = get_jwt_identity()
    data      = request.get_json()
    new_order = data.get('order', [])

    if not new_order:
        return jsonify({'error': 'order array is required'}), 400

    for index, item_id in enumerate(new_order):
        item = ScheduleItem.query.filter_by(
            id      = item_id,
            user_id = user_id,
        ).first()
        if item:
            item.order = index

    db.session.commit()
    return jsonify({'message': 'Schedule reordered'}), 200


# ─── DELETE ITEM ──────────────────────────────────────────────────────────────
@schedule_bp.route('/<int:item_id>', methods=['DELETE'])
@jwt_required()
def delete_item(item_id):
    user_id = get_jwt_identity()

    item = ScheduleItem.query.filter_by(
        id      = item_id,
        user_id = user_id,
    ).first()

    if not item:
        return jsonify({'error': 'Item not found'}), 404

    db.session.delete(item)
    db.session.commit()
    return jsonify({'message': 'Item deleted'}), 200


# ─── CLEAR ALL ────────────────────────────────────────────────────────────────
@schedule_bp.route('/clear', methods=['DELETE'])
@jwt_required()
def clear_schedule():
    user_id = get_jwt_identity()
    ScheduleItem.query.filter_by(user_id=user_id).delete()
    db.session.commit()
    return jsonify({'message': 'Schedule cleared'}), 200