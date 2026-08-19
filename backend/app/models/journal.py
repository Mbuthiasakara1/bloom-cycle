from datetime import datetime
from app.extensions import db

class JournalEntry(db.Model):
    __tablename__ = 'journal_entries'

    id         = db.Column(db.Integer, primary_key=True)
    user_id    = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    date       = db.Column(db.Date, nullable=False)
    note       = db.Column(db.Text, nullable=True)
    font_size  = db.Column(db.String(10), default='medium')
    phase      = db.Column(db.String(20), nullable=True)
    cycle_day  = db.Column(db.Integer, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id':         self.id,
            'date':       self.date.isoformat(),
            'note':       self.note,
            'font_size':  self.font_size,
            'phase':      self.phase,
            'cycle_day':  self.cycle_day,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
        }