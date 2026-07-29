from datetime import datetime
from app.extensions import db

class JournalEntry(db.Model):
    __tablename__ = 'journal_entries'

    id        = db.Column(db.Integer, primary_key=True)
    user_id   = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    date      = db.Column(db.Date, nullable=False)
    phase     = db.Column(db.String(20), nullable=True)
    cycle_day = db.Column(db.Integer, nullable=True)

    # Morning
    morning_mood     = db.Column(db.String(20), nullable=True)
    morning_symptoms = db.Column(db.ARRAY(db.String), nullable=True)
    morning_note     = db.Column(db.Text, nullable=True)
    morning_saved    = db.Column(db.Boolean, default=False)

    # Lunch
    lunch_mood     = db.Column(db.String(20), nullable=True)
    lunch_symptoms = db.Column(db.ARRAY(db.String), nullable=True)
    lunch_note     = db.Column(db.Text, nullable=True)
    lunch_saved    = db.Column(db.Boolean, default=False)

    # Evening
    evening_mood     = db.Column(db.String(20), nullable=True)
    evening_symptoms = db.Column(db.ARRAY(db.String), nullable=True)
    evening_note     = db.Column(db.Text, nullable=True)
    evening_saved    = db.Column(db.Boolean, default=False)

    # Prompt pack entries saved as JSON array
    prompt_entries = db.Column(db.JSON, nullable=True, default=list)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id':               self.id,
            'date':             self.date.isoformat(),
            'phase':            self.phase,
            'cycle_day':        self.cycle_day,
            'morning_mood':     self.morning_mood,
            'morning_symptoms': self.morning_symptoms or [],
            'morning_note':     self.morning_note,
            'morning_saved':    self.morning_saved,
            'lunch_mood':       self.lunch_mood,
            'lunch_symptoms':   self.lunch_symptoms or [],
            'lunch_note':       self.lunch_note,
            'lunch_saved':      self.lunch_saved,
            'evening_mood':     self.evening_mood,
            'evening_symptoms': self.evening_symptoms or [],
            'evening_note':     self.evening_note,
            'evening_saved':    self.evening_saved,
            'prompt_entries':   self.prompt_entries or [],
            'created_at':       self.created_at.isoformat(),
        }