import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LocationPicker from '../components/LocationPicker.jsx';
import { createReport } from '../api/api.js';
import { CATEGORIES } from '../constants.js';

// Shrinks photos so they stay small and upload fast
function fileToDataUrl(file, maxSize = 900) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ReportForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', category: 'road', description: '', address: '' });
  const [photo, setPhoto] = useState(null);
  const [location, setLocation] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors({ ...errors, photo: 'Please choose an image file.' });
      return;
    }
    try {
      setPhoto(await fileToDataUrl(file));
      setErrors({ ...errors, photo: undefined });
    } catch {
      setErrors({ ...errors, photo: 'Could not read that image. Try another one.' });
    }
  }

  function validate() {
    const e = {};
    if (form.title.trim().length < 5) e.title = 'Give your report a short title (at least 5 characters).';
    if (form.description.trim().length < 15) e.description = 'Please describe the problem (at least 15 characters).';
    if (!location) e.location = 'Please drop a pin on the map.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const report = await createReport({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        address: form.address.trim(),
        lat: location.lat,
        lng: location.lng,
        photo,
      });
      navigate(`/report/${report.id}`);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="container narrow">
        <div className="page-head">
          <div>
            <h1>Report a problem</h1>
            <p>Our AI will assess how urgent it is and check for duplicates.</p>
          </div>
        </div>

        <form className="panel" onSubmit={onSubmit} noValidate>
          {serverError && <div className="alert alert-error" role="alert">{serverError}</div>}

          <div className="field">
            <label htmlFor="title">Title</label>
            <input id="title" name="title" placeholder="e.g. Deep pothole near the bus stop" value={form.title} onChange={onChange} />
            {errors.title && <div className="error-text">{errors.title}</div>}
          </div>

          <div className="field">
            <label htmlFor="category">Category</label>
            <select id="category" name="category" value={form.category} onChange={onChange}>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.icon} {c.label}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="description">Description</label>
            <textarea id="description" name="description" rows="4" placeholder="What is the problem? How long has it been there? Is it dangerous?" value={form.description} onChange={onChange} />
            {errors.description && <div className="error-text">{errors.description}</div>}
          </div>

          <div className="field">
            <label htmlFor="photo">Photo (optional but helpful)</label>
            <input id="photo" type="file" accept="image/*" onChange={onPhoto} />
            {errors.photo && <div className="error-text">{errors.photo}</div>}
            {photo && (
              <div className="preview">
                <img src={photo} alt="Preview of the uploaded problem" />
                <button type="button" className="btn btn-outline" onClick={() => setPhoto(null)}>Remove photo</button>
              </div>
            )}
          </div>

          <div className="field">
            <label>Location</label>
            <LocationPicker value={location} onChange={setLocation} />
            {errors.location && <div className="error-text">{errors.location}</div>}
          </div>

          <div className="field">
            <label htmlFor="address">Nearby landmark (optional)</label>
            <input id="address" name="address" placeholder="e.g. Near Zindabazar Point" value={form.address} onChange={onChange} />
          </div>

          <button className="btn btn-primary btn-lg btn-block" disabled={loading}>
            {loading ? '🤖 Analyzing your report…' : 'Submit report'}
          </button>
        </form>
      </div>
    </div>
  );
}