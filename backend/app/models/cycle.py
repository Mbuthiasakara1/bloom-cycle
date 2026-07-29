from datetime import datetime
from app.extensions import db


class CycleData(db.Model):
    __tablename__ = 'cycle_data'

    id              = db.Column(db.Integer, primary_key=True)
    user_id         = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    period_start    = db.Column(db.Date, nullable=True)
    cycle_length    = db.Column(db.Integer, default=28)
    period_duration = db.Column(db.Integer, default=5)
    updated_at      = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'period_start':    self.period_start.isoformat() if self.period_start else None,
            'cycle_length':    self.cycle_length,
            'period_duration': self.period_duration,
            'updated_at':      self.updated_at.isoformat(),
        }