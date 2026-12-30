CREATE TABLE players(email TEXT PRIMARY KEY, name TEXT NOT NULL, salt TEXT, pass TEXT, recovery TEXT, sid TEXT, expires INTEGER, stats TEXT DEFAULT '{}');
