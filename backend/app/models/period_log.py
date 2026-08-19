from datetime import date
from app.extensions import db

class PeriodLog(db.Model):
    __tablename__ = 'period_logs'

    id           = db.Column(db.Integer, primary_key=True)
    user_id      = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)

    started_on   = db.Column(db.Date, nullable=False)
    ended_on     = db.Column(db.Date, nullable=True)   # null until user logs end
    duration     = db.Column(db.Integer, nullable=True) # calculated when ended_on is set
    cycle_length = db.Column(db.Integer, nullable=True) # gap from previous period start to this one
    notes        = db.Column(db.Text, nullable=True)    # optional e.g. "very heavy" "spotting only"

    created_at   = db.Column(db.DateTime, default=db.func.now())
    updated_at   = db.Column(db.DateTime, default=db.func.now(), onupdate=db.func.now())

    def to_dict(self):
        return {
            'id':           self.id,
            'started_on':   self.started_on.isoformat(),
            'ended_on':     self.ended_on.isoformat() if self.ended_on else None,
            'duration':     self.duration,
            'cycle_length': self.cycle_length,
            'notes':        self.notes,
            'created_at':   self.created_at.isoformat(),
        }