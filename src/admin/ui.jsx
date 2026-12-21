import React, { createContext, useContext, useEffect, useRef } from 'react';
import { Icon } from '../ui';
export const AdminContext = createContext(null);
export const useAdmin = () => useContext(AdminContext);
export function Button({ children, className = '', ...props }) { return <button type="button" className={'cms-btn ' + className} {...props}>{children}</button>; }
export function Field({ label, children }) { return <label className="cms-field"><span>{label}</span>{children}</label>; }
export function TextField({ label, value, onChange, type = 'text' }) {
  return <Field label={label}>{type === 'textarea' ? <textarea value={value ?? ''} rows={4} onChange={e => onChange(e.target.value)} /> : <input type={type} value={value ?? ''} min={type === 'number' ? 0 : undefined} onChange={e => onChange(type === 'number' ? Number(e.target.value) : e.target.value)} />}</Field>;
}
export function Modal({ title, onClose, className = '', children, actions }) {
  const ref = useRef(null);
  useEffect(() => { const d = ref.current; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return <dialog ref={ref} className={'cms-modal ' + className} aria-label={title} onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => e.target === ref.current && onClose()}>
    <div className="cms-modal-in"><header><h2>{title}</h2><div className="cms-modal-actions">{actions}<button type="button" className="cms-x" aria-label="إغلاق" onClick={onClose}><Icon name="close" size={20} /></button></div></header>{children}</div>
  </dialog>;
}
export const dateTime = v => v ? new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' }).format(new Date(v)) : 'لسه';
export const cairoDay = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
