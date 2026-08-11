import React from "react";
import { useMemo, useState } from 'react';
import Modal, { Field } from './Modal.jsx';

function readFileAsDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

export default function ActionModal({ title, fields, initial = {}, onClose, onSave, wide = true, note }) {
  const [form, setForm] = useState(initial);
  const [savingFile, setSavingFile] = useState(false);
  const set = (key, value) => setForm((old) => ({ ...old, [key]: value }));
  const formId = useMemo(() => `modal-form-${Math.random().toString(36).slice(2)}`, []);

  async function handleFile(field, file) {
    if (!file) return;
    setSavingFile(true);
    const data = await readFileAsDataUrl(file);
    setForm((old) => ({
      ...old,
      [field.name]: file.name,
      fileName: file.name,
      fileData: data,
      fileType: file.type,
      fileSize: file.size,
      uploadedAt: new Date().toISOString(),
    }));
    setSavingFile(false);
  }

  return (
    <Modal title={title} onClose={onClose} wide={wide}>
      {note && <p className="modal-note">{note}</p>}
      <form
        id={formId}
        className="modal-form improved polished"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(form);
        }}
      >
        {fields.map((f) => (
          <Field key={f.name} label={f.label} full={f.full || f.type === 'textarea' || f.type === 'file'}>
            {f.type === 'select' ? (
              <select value={form[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)}>
                {(f.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : f.type === 'textarea' ? (
              <textarea value={form[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)} placeholder={f.placeholder || ''} rows={f.rows || 4} />
            ) : f.type === 'file' ? (
              <div className="file-field polished-file">
                <input type="file" accept={f.accept || '*/*'} onChange={(e) => handleFile(f, e.target.files?.[0])} />
                <small>{savingFile ? 'Preparing file...' : (form.fileName || form[f.name] ? `Selected: ${form.fileName || form[f.name]}` : 'PDF, document, spreadsheet or image accepted')}</small>
              </div>
            ) : (
              <input type={f.type || 'text'} value={form[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)} placeholder={f.placeholder || ''} />
            )}
          </Field>
        ))}
      </form>
      <div className="modal-actions sticky-actions">
        <button type="button" className="secondary-btn" onClick={onClose}>Cancel</button>
        <button type="submit" form={formId} className="primary-btn">Save</button>
      </div>
    </Modal>
  );
}
