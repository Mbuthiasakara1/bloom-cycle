from datetime import date, timedelta
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.cycle import CycleData
from app.models.period_log import PeriodLog

cycle_bp = Blueprint('cycle', __name__)


# ─── PHASE CALCULATOR ─────────────────────────────────────────────────────────
def calculate_phase(period_start, cycle_length, period_duration, target_date=None):
    """
    Given a period start date, cycle length and period duration,
    calculate the current phase for any given date.
    """
    if target_date is None:
        target_date = date.today()

    if isinstance(period_start, str):
        period_start = date.fromisoformat(period_start)
    if isinstance(target_date, str):
        target_date = date.fromisoformat(target_date)

    days_since_start = (target_date - period_start).days

    if days_since_start < 0:
        return {
            'phase':                 'unknown',
            'cycle_day':             None,
            'days_until_next_phase': None,
            'next_phase':            None,
            'next_period_date':      None,
            'days_until_period':     None,
        }

    # Which cycle are we in
    cycles_completed = days_since_start // cycle_length

    # Day within current cycle — 1 indexed
    cycle_day = (days_since_start % cycle_length) + 1

    # Phase boundaries
    ovulation_day   = round(cycle_length / 2)
    ovulation_start = ovulation_day - 1
    ovulation_end   = ovulation_day + 1

    if cycle_day <= period_duration:
        phase = 'menstrual'
        days_until_next_phase = period_duration - cycle_day + 1
        next_phase = 'follicular'

    elif cycle_day < ovulation_start:
        phase = 'follicular'
        days_until_next_phase = ovulation_start - cycle_day
        next_phase = 'ovulation'

    elif cycle_day <= ovulation_end:
        phase = 'ovulation'
        days_until_next_phase = ovulation_end - cycle_day + 1
        next_phase = 'luteal'

    else:
        phase = 'luteal'
        days_until_next_phase = cycle_length - cycle_day + 1
        next_phase = 'menstrual'

    # Next period date
    next_period_date = period_start + timedelta(
        days=(cycles_completed + 1) * cycle_length
    )

    days_until_period = (next_period_date - target_date).days

    # Flag if cycle is running unusually long
    is_late = days_since_start > (cycle_length + 7)

    return {
        'phase':                 phase,
        'cycle_day':             cycle_day,
        'cycle_length':          cycle_length,
        'period_duration':       period_duration,
        'days_until_next_phase': days_until_next_phase,
        'next_phase':            next_phase,
        'next_period_date':      next_period_date.isoformat(),
        'days_until_period':     days_until_period,
        'period_start':          period_start.isoformat(),
        'is_late':               is_late,
    }


def recalculate_averages(user_id):
    """
    After every new period log, recalculate the user's
    average cycle length and period duration from real data.
    Uses last 6 periods for the average.
    """
    logs = PeriodLog.query.filter_by(user_id=user_id)\
        .order_by(PeriodLog.started_on.desc())\
        .limit(6).all()

    cycle_data = CycleData.query.filter_by(user_id=user_id).first()
    if not cycle_data:
        return

    # Average cycle length from logs that have a cycle_length recorded
    cycle_lengths = [l.cycle_length for l in logs if l.cycle_length]
    if cycle_lengths:
        cycle_data.average_cycle_length = round(
            sum(cycle_lengths) / len(cycle_lengths)
        )

    # Average period duration from logs that have ended
    durations = [l.duration for l in logs if l.duration]
    if durations:
        cycle_data.average_period_duration = round(
            sum(durations) / len(durations)
        )

    db.session.commit()


# ─── INITIAL SETUP ────────────────────────────────────────────────────────────
@cycle_bp.route('/setup', methods=['POST'])
@jwt_required()
def setup_cycle():
    """
    Called once after registration.
    User tells us when their last period started and
    their estimated cycle length to get started.
    """
    user_id = get_jwt_identity()
    data    = request.get_json()

    period_start    = data.get('period_start')
    cycle_length    = data.get('cycle_length', 28)
    period_duration = data.get('period_duration', 5)
    notes           = data.get('notes', None)

    if not period_start:
        return jsonify({'error': 'Period start date is required'}), 400

    if not (21 <= int(cycle_length) <= 60):
        return jsonify({'error': 'Cycle length must be between 21 and 60 days'}), 400

    if not (1 <= int(period_duration) <= 10):
        return jsonify({'error': 'Period duration must be between 1 and 10 days'}), 400

    try:
        start_date = date.fromisoformat(period_start)
    except ValueError:
        return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400

    # Create the first period log
    log = PeriodLog(
        user_id    = user_id,
        started_on = start_date,
        notes      = notes,
    )
    db.session.add(log)

    # Create or update cycle data
    cycle_data = CycleData.query.filter_by(user_id=user_id).first()
    if not cycle_data:
        cycle_data = CycleData(
            user_id                  = user_id,
            average_cycle_length     = int(cycle_length),
            average_period_duration  = int(period_duration),
            last_period_start        = start_date,
            total_periods_logged     = 1,
        )
        db.session.add(cycle_data)
    else:
        cycle_data.last_period_start       = start_date
        cycle_data.average_cycle_length    = int(cycle_length)
        cycle_data.average_period_duration = int(period_duration)
        cycle_data.total_periods_logged    += 1

    db.session.commit()

    phase_info = calculate_phase(
        period_start    = start_date,
        cycle_length    = int(cycle_length),
        period_duration = int(period_duration),
    )

    return jsonify({
        'message':    'Cycle set up successfully',
        'cycle_data': cycle_data.to_dict(),
        'phase_info': phase_info,
    }), 201


# ─── LOG PERIOD START ─────────────────────────────────────────────────────────
@cycle_bp.route('/log-start', methods=['POST'])
@jwt_required()
def log_period_start():
    """
    Called every time a new period starts.
    This is the main action users take each month.
    """
    user_id = get_jwt_identity()
    data    = request.get_json()

    started_on = data.get('started_on')
    notes      = data.get('notes', None)

    if not started_on:
        return jsonify({'error': 'started_on date is required'}), 400

    try:
        start_date = date.fromisoformat(started_on)
    except ValueError:
        return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400

    # Get the previous period log to calculate cycle length
    previous_log = PeriodLog.query.filter_by(user_id=user_id)\
        .order_by(PeriodLog.started_on.desc())\
        .first()

    # Calculate how long the cycle was
    cycle_length = None
    if previous_log:
        cycle_length = (start_date - previous_log.started_on).days

    # Create the new period log
    new_log = PeriodLog(
        user_id      = user_id,
        started_on   = start_date,
        cycle_length = cycle_length,
        notes        = notes,
    )
    db.session.add(new_log)

    # Update cycle data with the new start date
    cycle_data = CycleData.query.filter_by(user_id=user_id).first()
    if cycle_data:
        cycle_data.last_period_start     = start_date
        cycle_data.last_period_end       = None
        cycle_data.total_periods_logged += 1
    else:
        cycle_data = CycleData(
            user_id               = user_id,
            last_period_start     = start_date,
            total_periods_logged  = 1,
        )
        db.session.add(cycle_data)

    db.session.commit()

    # Recalculate averages from real data
    recalculate_averages(user_id)

    # Refresh cycle_data after recalculation
    cycle_data = CycleData.query.filter_by(user_id=user_id).first()

    phase_info = calculate_phase(
        period_start    = start_date,
        cycle_length    = cycle_data.average_cycle_length,
        period_duration = cycle_data.average_period_duration,
    )

    return jsonify({
        'message':      'Period logged successfully',
        'log':          new_log.to_dict(),
        'cycle_length': cycle_length,
        'phase_info':   phase_info,
    }), 201


# ─── LOG PERIOD END ───────────────────────────────────────────────────────────
@cycle_bp.route('/log-end', methods=['PUT'])
@jwt_required()
def log_period_end():
    """
    Called when the user's period ends.
    Updates the most recent period log with the end date
    and calculates how long it lasted.
    """
    user_id = get_jwt_identity()
    data    = request.get_json()

    ended_on = data.get('ended_on')

    if not ended_on:
        return jsonify({'error': 'ended_on date is required'}), 400

    try:
        end_date = date.fromisoformat(ended_on)
    except ValueError:
        return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400

    # Find the most recent period log that has not ended yet
    current_log = PeriodLog.query.filter_by(
        user_id  = user_id,
        ended_on = None
    ).order_by(PeriodLog.started_on.desc()).first()

    if not current_log:
        return jsonify({'error': 'No active period found to end'}), 404

    if end_date < current_log.started_on:
        return jsonify({'error': 'End date cannot be before start date'}), 400

    # Calculate duration
    duration = (end_date - current_log.started_on).days + 1

    current_log.ended_on = end_date
    current_log.duration = duration

    # Update cycle data
    cycle_data = CycleData.query.filter_by(user_id=user_id).first()
    if cycle_data:
        cycle_data.last_period_end = end_date

    db.session.commit()

    # Recalculate averages
    recalculate_averages(user_id)

    return jsonify({
        'message':  'Period end logged successfully',
        'log':      current_log.to_dict(),
        'duration': duration,
    }), 200


# ─── GET CURRENT PHASE ────────────────────────────────────────────────────────
@cycle_bp.route('/current', methods=['GET'])
@jwt_required()
def get_current_phase():
    """
    Returns today's phase based on the most recent
    period log and the user's calculated averages.
    """
    user_id    = get_jwt_identity()
    cycle_data = CycleData.query.filter_by(user_id=user_id).first()

    if not cycle_data or not cycle_data.last_period_start:
        return jsonify({
            'error':   'No cycle data found',
            'message': 'Please log your last period to get started'
        }), 404

    # Check if period is running late
    days_since = (date.today() - cycle_data.last_period_start).days
    is_late    = days_since > (cycle_data.average_cycle_length + 7)

    phase_info = calculate_phase(
        period_start    = cycle_data.last_period_start,
        cycle_length    = cycle_data.average_cycle_length,
        period_duration = cycle_data.average_period_duration,
    )

    # Add a late flag message for the frontend
    if is_late:
        phase_info['late_message'] = (
            f'Your period is {days_since - cycle_data.average_cycle_length} days late. '
            'This can happen due to stress, travel or hormonal changes. '
            'If you have started your period please log it.'
        )

    return jsonify({
        'cycle_data': cycle_data.to_dict(),
        'phase_info': phase_info,
    }), 200


# ─── GET PHASE FOR A SPECIFIC DATE ───────────────────────────────────────────
@cycle_bp.route('/phase-for-date', methods=['GET'])
@jwt_required()
def get_phase_for_date():
    """
    Given any past date, returns what phase the user was in.
    Used by journal history to show correct phase per entry.
    Example: GET /api/cycle/phase-for-date?date=2026-07-15
    """
    user_id    = get_jwt_identity()
    target     = request.args.get('date')

    if not target:
        return jsonify({'error': 'date parameter is required'}), 400

    try:
        target_date = date.fromisoformat(target)
    except ValueError:
        return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400

    # Find the most recent period that started on or before the target date
    relevant_log = PeriodLog.query.filter(
        PeriodLog.user_id    == user_id,
        PeriodLog.started_on <= target_date,
    ).order_by(PeriodLog.started_on.desc()).first()

    if not relevant_log:
        return jsonify({'error': 'No period logged before this date'}), 404

    cycle_data = CycleData.query.filter_by(user_id=user_id).first()

    phase_info = calculate_phase(
        period_start    = relevant_log.started_on,
        cycle_length    = cycle_data.average_cycle_length,
        period_duration = cycle_data.average_period_duration,
        target_date     = target_date,
    )

    return jsonify({'phase_info': phase_info}), 200


# ─── GET PERIOD HISTORY ───────────────────────────────────────────────────────
@cycle_bp.route('/history', methods=['GET'])
@jwt_required()
def get_period_history():
    """
    Returns all past period logs for the user.
    Used to show cycle history and patterns.
    """
    user_id = get_jwt_identity()

    logs = PeriodLog.query.filter_by(user_id=user_id)\
        .order_by(PeriodLog.started_on.desc())\
        .all()

    cycle_data = CycleData.query.filter_by(user_id=user_id).first()

    return jsonify({
        'total_periods_logged':  len(logs),
        'average_cycle_length':  cycle_data.average_cycle_length if cycle_data else None,
        'average_period_duration': cycle_data.average_period_duration if cycle_data else None,
        'logs': [log.to_dict() for log in logs],
    }), 200