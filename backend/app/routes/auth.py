import re
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from flask_mail import Message
from app.extensions import db, bcrypt, mail
from app.models.user import User

auth_bp = Blueprint('auth', __name__)


# ─── PASSWORD VALIDATOR ───────────────────────────────────────────────────────
def validate_password(password):
    """
    Returns (True, None) if password is strong.
    Returns (False, error_message) if it fails.
    """
    if len(password) < 8:
        return False, 'Password must be at least 8 characters'

    if not re.search(r'[A-Z]', password):
        return False, 'Password must contain at least one uppercase letter'

    if not re.search(r'[a-z]', password):
        return False, 'Password must contain at least one lowercase letter'

    if not re.search(r'\d', password):
        return False, 'Password must contain at least one number'

    if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        return False, 'Password must contain at least one special character'

    return True, None


# ─── REGISTER ────────────────────────────────────────────────────────────────
@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()

    # Pull and clean fields
    name     = data.get('name', '').strip()
    email    = data.get('email', '').strip().lower()
    password = data.get('password', '')

    # Validate required fields
    if not name or not email or not password:
        return jsonify({'error': 'Name, email and password are required'}), 400

    # Validate password strength
    is_valid, error_message = validate_password(password)
    if not is_valid:
        return jsonify({'error': error_message}), 400

    # Validate email format
    if not re.match(r'^[\w\.-]+@[\w\.-]+\.\w+$', email):
        return jsonify({'error': 'Please enter a valid email address'}), 400

    # Check if email already exists
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'An account with this email already exists'}), 409

    # Hash password and save user
    password_hash = bcrypt.generate_password_hash(password).decode('utf-8')
    user = User(name=name, email=email, password_hash=password_hash)

    db.session.add(user)
    db.session.commit()

    # Send welcome email — does not block registration if it fails
    try:
        msg = Message(
            subject='Welcome to BloomCycle 🌸',
            sender=current_app.config['MAIL_USERNAME'],
            recipients=[email]
        )
        msg.body = f'''Hello {name},

Welcome to BloomCycle! Your account has been created successfully.

BloomCycle is your personal PMDD wellness companion. Track your cycle, journal your feelings, and chat with Bloom whenever you need support.

You are not alone.

With love,
The BloomCycle Team 🌸
'''
        mail.send(msg)
    except Exception as e:
        print(f'Welcome email failed: {e}')

    # Create token and return — user is immediately logged in
    token = create_access_token(identity=str(user.id))

    return jsonify({
        'message': 'Account created successfully',
        'token':   token,
        'user':    user.to_dict()
    }), 201


# ─── LOGIN ────────────────────────────────────────────────────────────────────
@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()

    email    = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400

    # Find user — same error for wrong email or wrong password
    # This is intentional — never reveal which one is wrong
    user = User.query.filter_by(email=email).first()

    if not user or not bcrypt.check_password_hash(user.password_hash, password):
        return jsonify({'error': 'Invalid email or password'}), 401

    token = create_access_token(identity=str(user.id))

    return jsonify({
        'message': 'Login successful',
        'token':   token,
        'user':    user.to_dict()
    }), 200


# ─── GET CURRENT USER ─────────────────────────────────────────────────────────
@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def me():
    user_id = get_jwt_identity()
    user    = User.query.get(user_id)

    if not user:
        return jsonify({'error': 'User not found'}), 404

    return jsonify({'user': user.to_dict()}), 200


# ─── CHANGE PASSWORD ──────────────────────────────────────────────────────────
@auth_bp.route('/change-password', methods=['PUT'])
@jwt_required()
def change_password():
    user_id  = get_jwt_identity()
    user     = User.query.get(user_id)
    data     = request.get_json()

    current  = data.get('current_password', '')
    new_pass = data.get('new_password', '')

    # Verify they know their current password first
    if not bcrypt.check_password_hash(user.password_hash, current):
        return jsonify({'error': 'Current password is incorrect'}), 401

    # Validate new password strength
    is_valid, error_message = validate_password(new_pass)
    if not is_valid:
        return jsonify({'error': error_message}), 400

    user.password_hash = bcrypt.generate_password_hash(new_pass).decode('utf-8')
    db.session.commit()

    return jsonify({'message': 'Password updated successfully'}), 200