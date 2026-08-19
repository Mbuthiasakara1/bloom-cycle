from app.extensions import db

class CycleData(db.Model):
    __tablename__ = 'cycle_data'

    id                   = db.Column(db.Integer, primary_key=True)
    user_id              = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)

    # These come from the user at setup
    # and get recalculated as more periods are logged
    average_cycle_length = db.Column(db.Integer, default=28)
    average_period_duration = db.Column(db.Integer, default=5)

    # The most recent period start — updated every time a new period is logged
    last_period_start    = db.Column(db.Date, nullable=True)
    last_period_end      = db.Column(db.Date, nullable=True)

    # How many periods have been logged — used to know how reliable the average is
    total_periods_logged = db.Column(db.Integer, default=0)

    updated_at           = db.Column(db.DateTime, default=db.func.now(), onupdate=db.func.now())

    def to_dict(self):
        return {
            'average_cycle_length':    self.average_cycle_length,
            'average_period_duration': self.average_period_duration,
            'last_period_start':       self.last_period_start.isoformat() if self.last_period_start else None,
            'last_period_end':         self.last_period_end.isoformat() if self.last_period_end else None,
            'total_periods_logged':    self.total_periods_logged,
        }