import React from 'react';
import './App.css';
import { useEffect, useState } from 'react';
import { API_URL } from './config';

function ProfileCard({ user }) {
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState(user.bio);
  return (
    <div className="card profile">
      <div className="row">
        <img src={user.avatar} alt={user.name} style={{ width: 56, height: 56, borderRadius: '50%' }} />
        <div>
          <h3 className="title" style={{ marginBottom: 4 }}>{user.name}</h3>
          <div className="muted">{user.title}</div>
        </div>
      </div>
      <div style={{ marginTop: 12 }}>
        {isEditing ? (
          <div className="row">
            <input className="input" value={bio} onChange={e => setBio(e.target.value)} />
            <button className="btn" onClick={() => setIsEditing(false)}>Save</button>
          </div>
        ) : (
          <p className="muted">{bio}</p>
        )}
      </div>
      <button className="btn" style={{ marginTop: 12 }} onClick={() => setIsEditing(v => !v)}>{isEditing ? 'Done' : 'Edit'}</button>
    </div>
  );
}

function WeatherWidget() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const city = 'London';
  useEffect(() => {
    async function fetchWeather() {
      try {
        // Free API without key via open-meteo for demo purposes
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=51.50&longitude=-0.12&current_weather=true');
        const json = await res.json();
        setData({
          city,
          temperature: json.current_weather?.temperature,
          condition: `Winds ${json.current_weather?.windspeed} km/h`,
        });
      } catch (e) {
        setData(null);
      } finally {
        setLoading(false);
      }
    }
    fetchWeather();
  }, []);
  return (
    <div className="card weather">
      <h3 className="title">Weather</h3>
      {loading ? <div className="muted">Loading...</div> : (
        data ? (
          <div>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 18 }}>{data.city}</div>
                <div className="muted">{data.condition}</div>
              </div>
              <div style={{ fontSize: 36, fontWeight: 700 }}>{Math.round(data.temperature)}°C</div>
            </div>
          </div>
        ) : <div className="muted">Failed to load weather</div>
      )}
    </div>
  );
}

function QuoteGenerator() {
  const builtinQuotes = [
    'The only way to do great work is to love what you do. — Steve Jobs',
    'It always seems impossible until it’s done. — Nelson Mandela',
    'Whether you think you can or you think you can’t, you’re right. — Henry Ford',
    'Success is not final, failure is not fatal: it is the courage to continue that counts. — Winston Churchill',
    'Do something today that your future self will thank you for. — Unknown',
    'Dream big and dare to fail. — Norman Vaughan',
    'We are what we repeatedly do. Excellence, then, is not an act, but a habit. — Will Durant',
    'The best time to plant a tree was 20 years ago. The second best time is now. — Chinese Proverb',
    'If you want to lift yourself up, lift up someone else. — Booker T. Washington',
    'Everything you can imagine is real. — Pablo Picasso'
  ];
  const today = new Date();
  const start = new Date(today.getFullYear(), 0, 0);
  const day = Math.floor((today - start) / 86400000);
  const dailyQuote = builtinQuotes[day % builtinQuotes.length];

  const [loading, setLoading] = useState(false);
  const [quote, setQuote] = useState(dailyQuote);
  async function fetchQuote() {
    setLoading(true);
    try {
      const res = await fetch('https://api.quotable.io/random');
      const json = await res.json();
      setQuote(`${json.content} — ${json.author}`);
    } catch (e) {
      // keep daily quote as fallback
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { /* try to fetch a fresh one on first load */ fetchQuote(); }, []);
  return (
    <div className="card quote">
      <h3 className="title">Daily Inspiration</h3>
      <p className="muted" style={{ minHeight: 48 }}>{quote}</p>
      <button className="btn" onClick={fetchQuote} disabled={loading}>{loading ? 'Loading...' : 'New Quote'}</button>
    </div>
  );
}

function NotesManager() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API_URL}/api/note`);
        const json = await res.json();
        setText(json.note || '');
      } catch (e) {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function save() {
    await fetch(`${API_URL}/api/note`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ note: text }) });
  }

  return (
    <div className="card notes">
      <h3 className="title">Notes</h3>
      {loading ? <div className="muted">Loading...</div> : (
        <>
          <textarea className="textarea" value={text} onChange={e => setText(e.target.value)} placeholder="Write your note here..." />
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn" onClick={save}>Save</button>
            <button className="btn" style={{ background: '#6b7280' }} onClick={() => setText('')}>Clear</button>
          </div>
        </>
      )}
    </div>
  );
}

export default function App() {
  const demoUser = {
    name: 'Alex Johnson',
    title: 'Student Developer',
    bio: 'Learning full‑stack by building a personal dashboard.',
    avatar: 'https://i.pravatar.cc/100?img=68'
  };
  return (
    <div className="container">
      <h2 className="title" style={{ fontSize: 28 }}>My Space</h2>
      <div className="grid">
        <ProfileCard user={demoUser} />
        <WeatherWidget />
        <QuoteGenerator />
        <NotesManager />
      </div>
    </div>
  );
}

