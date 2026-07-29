from datetime import datetime
from app.extensions import db

class ScheduleItem(db.Model):
    __tablename__ = 'schedule_items'

    id         = db.Column(db.Integer, primary_key=True)
    user_id    = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    time       = db.Column(db.String(10), nullable=False)
    activity   = db.Column(db.String(200), nullable=False)
    category   = db.Column(db.String(50), nullable=True)
    phase_note = db.Column(db.Text, nullable=True)
    order      = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id':         self.id,
            'time':       self.time,
            'activity':   self.activity,
            'category':   self.category,
            'phase_note': self.phase_note,
            'order':      self.order,
        }