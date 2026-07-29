from flask import Flask
from flask_cors import CORS
from config import Config
from app.extensions import db, jwt, bcrypt, mail

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Init extensions
    db.init_app(app)
    jwt.init_app(app)
    bcrypt.init_app(app)
    mail.init_app(app)
    CORS(app, origins=['http://localhost:5173'], supports_credentials=True)

    # Import models here so SQLAlchemy knows about them
    from app.models import User, CycleData, JournalEntry, ScheduleItem, ChatMessage

    # Register blueprints
    from app.routes.auth     import auth_bp
    from app.routes.cycle    import cycle_bp
    from app.routes.journal  import journal_bp
    from app.routes.schedule import schedule_bp
    from app.routes.ai       import ai_bp

    app.register_blueprint(auth_bp,     url_prefix='/api/auth')
    app.register_blueprint(cycle_bp,    url_prefix='/api/cycle')
    app.register_blueprint(journal_bp,  url_prefix='/api/journal')
    app.register_blueprint(schedule_bp, url_prefix='/api/schedule')
    app.register_blueprint(ai_bp,       url_prefix='/api/ai')

    # Create tables
    with app.app_context():
        db.create_all()

    return app