from datetime import datetime
from app.extensions import db

class User(db.Model):
    __tablename__ = 'users'

    id            = db.Column(db.Integer, primary_key=True)
    name          = db.Column(db.String(100), nullable=False)
    email         = db.Column(db.String(150), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=True)
    google_id     = db.Column(db.String(255), unique=True, nullable=True)
    is_verified   = db.Column(db.Boolean, default=False)
    created_at    = db.Column(db.DateTime, default=datetime.utcnow)

    cycle_data      = db.relationship('CycleData',    backref='user', lazy=True, uselist=False)
    period_logs     = db.relationship('PeriodLog',    backref='user', lazy=True)
    journal_entries = db.relationship('JournalEntry', backref='user', lazy=True)
    schedule_items  = db.relationship('ScheduleItem', backref='user', lazy=True)
    chat_messages   = db.relationship('ChatMessage',  backref='user', lazy=True)

    def to_dict(self):
        return {
            'id':          self.id,
            'name':        self.name,
            'email':       self.email,
            'is_verified': self.is_verified,
            'has_google':  self.google_id is not None,
            'created_at':  self.created_at.isoformat(),
        }