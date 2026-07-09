import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { Mic, Save, RotateCcw, X, Sparkles, Paperclip, Loader2 } from 'lucide-react'
import { updateField, resetForm } from '../store/interactionSlice'
import { useCreateInteractionMutation, useUploadVoiceNoteMutation } from '../store/apiSlice'
import { autoFillForm } from '../store/interactionSlice'

const INTERACTION_TYPES = ['Meeting', 'Call', 'Email', 'Conference', 'Follow Up']
const SENTIMENTS = ['Positive', 'Neutral', 'Negative']

const sentimentStyles = {
  Positive: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
  Neutral: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
  Negative: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800',
}

export default function InteractionForm() {
  const dispatch = useDispatch()
  const { form, autoFilledFields } = useSelector((state) => state.interaction)
  const [errors, setErrors] = useState({})
  const [createInteraction, { isLoading: isSaving }] = useCreateInteractionMutation()
  const [uploadVoiceNote, { isLoading: isTranscribing }] = useUploadVoiceNoteMutation()
  const [highlight, setHighlight] = useState([])

  useEffect(() => {
    if (autoFilledFields?.length) {
      setHighlight(autoFilledFields)
      const timer = setTimeout(() => setHighlight([]), 2500)
      return () => clearTimeout(timer)
    }
  }, [autoFilledFields])

  const handleChange = (field) => (e) => {
    dispatch(updateField({ field, value: e.target.value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const validate = () => {
    const newErrors = {}
    if (!form.hcp_name?.trim()) newErrors.hcp_name = 'HCP name is required'
    if (!form.interaction_date) newErrors.interaction_date = 'Date is required'
    if (!form.interaction_time) newErrors.interaction_time = 'Time is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validate()) {
      toast.error('Please fill in the required fields.')
      return
    }
    try {
      await createInteraction({ ...form, source: 'form' }).unwrap()
      toast.success('Interaction saved successfully.')
      dispatch(resetForm())
    } catch (err) {
      toast.error(err?.data?.detail || 'Failed to save interaction. Please try again.')
    }
  }

  const handleClear = () => {
    dispatch(resetForm())
    setErrors({})
    toast('Form cleared.', { icon: '🧹' })
  }

  const handleVoiceUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const formData = new FormData()
    formData.append('file', file)
    try {
      const result = await uploadVoiceNote(formData).unwrap()
      dispatch(autoFillForm({ ...result.extracted, summary: result.summary }))
      toast.success('Voice note transcribed and form auto-filled.')
    } catch (err) {
      toast.error(err?.data?.detail || 'Voice transcription failed.')
    }
  }

  const fieldClass = (field) =>
    `field-input ${errors[field] ? '!border-rose-400 !ring-rose-200' : ''} ${
      highlight.includes(field) ? 'ring-2 ring-brand-400 border-brand-400 animate-fadeIn' : ''
    }`

  return (
    <div className="card flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Interaction Details</h2>
          <p className="text-xs text-slate-400">Fill manually or let the AI assistant auto-fill it</p>
        </div>
        {highlight.length > 0 && (
          <span className="flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 dark:bg-brand-950/50 dark:text-brand-300">
            <Sparkles size={12} /> AI auto-filled
          </span>
        )}
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        <div>
          <label className="field-label">HCP Name *</label>
          <input
            type="text"
            list="hcp-suggestions"
            value={form.hcp_name}
            onChange={handleChange('hcp_name')}
            placeholder="e.g. Dr. Sarah Smith"
            className={fieldClass('hcp_name')}
          />
          <datalist id="hcp-suggestions">
            <option value="Dr. Sarah Smith" />
            <option value="Dr. Rajesh Kumar" />
            <option value="Dr. Emily Chen" />
            <option value="Dr. Michael Brown" />
          </datalist>
          {errors.hcp_name && <p className="mt-1 text-xs font-medium text-rose-500">{errors.hcp_name}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="field-label">Interaction Type</label>
            <select value={form.interaction_type} onChange={handleChange('interaction_type')} className={fieldClass('interaction_type')}>
              {INTERACTION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Sentiment</label>
            <div className="flex gap-1.5">
              {SENTIMENTS.map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => dispatch(updateField({ field: 'sentiment', value: s }))}
                  className={`flex-1 rounded-lg border px-2 py-2.5 text-xs font-semibold transition ${
                    form.sentiment === s ? sentimentStyles[s] : 'border-slate-200 text-slate-400 hover:bg-slate-50 dark:border-slate-700'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="field-label">Date *</label>
            <input type="date" value={form.interaction_date} onChange={handleChange('interaction_date')} className={fieldClass('interaction_date')} />
            {errors.interaction_date && <p className="mt-1 text-xs font-medium text-rose-500">{errors.interaction_date}</p>}
          </div>
          <div>
            <label className="field-label">Time *</label>
            <input type="time" value={form.interaction_time} onChange={handleChange('interaction_time')} className={fieldClass('interaction_time')} />
            {errors.interaction_time && <p className="mt-1 text-xs font-medium text-rose-500">{errors.interaction_time}</p>}
          </div>
        </div>

        <div>
          <label className="field-label">Attendees</label>
          <input type="text" value={form.attendees} onChange={handleChange('attendees')} placeholder="Names, separated by commas" className={fieldClass('attendees')} />
        </div>

        <div>
          <label className="field-label">Topics Discussed</label>
          <textarea rows={2} value={form.topics} onChange={handleChange('topics')} placeholder="Products, clinical data discussed..." className={fieldClass('topics')} />
        </div>

        <div>
          <label className="field-label">Voice Note</label>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-200 py-3 text-sm text-slate-500 transition hover:border-brand-400 hover:text-brand-600 dark:border-slate-700">
            {isTranscribing ? <Loader2 size={16} className="animate-spin" /> : <Mic size={16} />}
            {isTranscribing ? 'Transcribing...' : 'Upload audio note (.mp3, .wav, .m4a)'}
            <input type="file" accept="audio/*" className="hidden" onChange={handleVoiceUpload} disabled={isTranscribing} />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="field-label flex items-center gap-1"><Paperclip size={11} /> Materials Shared</label>
            <input type="text" value={form.materials_shared} onChange={handleChange('materials_shared')} placeholder="Brochure, samples kit..." className={fieldClass('materials_shared')} />
          </div>
          <div>
            <label className="field-label">Samples Distributed</label>
            <input type="text" value={form.samples_distributed} onChange={handleChange('samples_distributed')} placeholder="e.g. 2 units of Product X" className={fieldClass('samples_distributed')} />
          </div>
        </div>

        <div>
          <label className="field-label">Outcomes</label>
          <textarea rows={2} value={form.outcomes} onChange={handleChange('outcomes')} placeholder="What was decided or agreed" className={fieldClass('outcomes')} />
        </div>

        <div>
          <label className="field-label">Follow-up Actions</label>
          <textarea rows={2} value={form.followups} onChange={handleChange('followups')} placeholder="Next steps and timing" className={fieldClass('followups')} />
        </div>

        {form.summary && (
          <div className="rounded-lg border border-brand-100 bg-brand-50/60 p-3 dark:border-brand-900 dark:bg-brand-950/30">
            <p className="mb-1 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-brand-700 dark:text-brand-300">
              <Sparkles size={11} /> AI Summary
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300">{form.summary}</p>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
        <button onClick={handleSave} disabled={isSaving} className="btn-primary flex-1">
          {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          Save Interaction
        </button>
        <button onClick={handleClear} className="btn-secondary">
          <RotateCcw size={16} /> Clear
        </button>
        <button onClick={handleClear} className="btn-ghost">
          <X size={16} /> Cancel
        </button>
      </div>
    </div>
  )
}
