import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  ImagePlus,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Wifi,
  Wrench,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import StatusBadge from '../../components/portal/StatusBadge';
import { useUserPortal } from '../../context/UserPortalContext';
import { PORTAL_DEPARTMENTS } from '../../data/userPortalData';
import { analyzeComplaintText } from '../../utils/aiTriage';

const CATEGORY_OPTIONS = [
  'Plumbing & Water Leak',
  'Network & Wi-Fi Connectivity',
  'Access Control & Security',
  'HVAC & Electrical',
  'Housekeeping & Sanitation',
  'General Facility Issue',
];

const CATEGORY_ICONS = {
  droplets: Droplets,
  wifi: Wifi,
  shield: ShieldCheck,
  thermometer: Thermometer,
  sparkles: Sparkles,
  wrench: Wrench,
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Smart Complaint Submission page (/complaints/new) matching the Stitch
 * smart_complaint_submission screen with deterministic local demo AI preview.
 */
export default function SubmitComplaint() {
  const navigate = useNavigate();
  const { userProfile, complaints, submitComplaint } = useUserPortal();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('auto');
  const [location, setLocation] = useState(userProfile.locationLabel);
  const [department, setDepartment] = useState('auto');
  const [attachment, setAttachment] = useState(null);
  const [attachmentError, setAttachmentError] = useState('');
  const [errors, setErrors] = useState({});
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const fileInputRef = useRef(null);
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const previewUrl = attachment?.previewUrl;
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [attachment?.previewUrl]);

  const combinedText = `${title} ${description}`.trim();
  const aiPreview = useMemo(
    () => analyzeComplaintText(combinedText, department, complaints),
    [combinedText, department, complaints],
  );

  const effectiveCategory = category === 'auto' ? aiPreview.category : category;
  const CategoryIcon = CATEGORY_ICONS[aiPreview.categoryIcon] ?? Sparkles;

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setAttachmentError('Please select a PNG, JPG, or WEBP image file.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setAttachmentError('Image file size must be 10 MB or smaller.');
      return;
    }

    setAttachmentError('');
    setAttachment({
      name: file.name,
      size: file.size,
      type: file.type,
      previewUrl: URL.createObjectURL(file),
    });
  };

  const handleRemoveAttachment = () => {
    setAttachment(null);
    setAttachmentError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!title.trim()) {
      nextErrors.title = 'Please enter a short title for the issue.';
    } else if (title.trim().length < 3) {
      nextErrors.title = 'Title must be at least 3 characters.';
    }

    if (!description.trim()) {
      nextErrors.description = 'Please describe what happened so the team can triage it.';
    } else if (description.trim().length < 5) {
      nextErrors.description = 'Description must be at least 5 characters.';
    }

    if (!location.trim()) {
      nextErrors.location = 'Please enter the building, floor, or unit location.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validateForm() || submittedTicket) return;

    const attachments = attachment
      ? [{ name: attachment.name, size: attachment.size, previewUrl: attachment.previewUrl }]
      : [];

    const created = submitComplaint({
      title: title.trim(),
      description: description.trim(),
      category,
      location: location.trim(),
      department,
      attachments,
    });

    if (!created) return;

    setSubmittedTicket(created);
    redirectTimerRef.current = setTimeout(() => {
      navigate(`/complaints/${created.id}`);
    }, 800);
  };

  return (
    <>
      <div className="flex flex-col gap-1">
        <h2 className="font-headline text-headline-md text-midnight-navy">
          Smart complaint submission
        </h2>
        <p className="font-body text-body-md text-slate-grey">
          Enter the issue details and optionally attach a photo. Review the local demo AI preview
          for suggested category, priority, and routing before submitting.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Submission Form */}
        <form
          noValidate
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col gap-6"
        >
          {/* Issue Title */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="issue-title" className="font-label text-label-lg text-midnight-navy">
              Issue title <span className="text-error">*</span>
            </label>
            <input
              id="issue-title"
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="e.g., Water dripping from ceiling pipe outside Room 412"
              className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
            />
            {errors.title && <p className="font-body text-body-sm text-error">{errors.title}</p>}
          </div>

          {/* Issue Description */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="issue-desc" className="font-label text-label-lg text-midnight-navy">
                Issue description <span className="text-error">*</span>
              </label>
              <span className="font-body text-body-sm text-slate-grey">
                Analyzed locally as you type
              </span>
            </div>
            <textarea
              id="issue-desc"
              rows={4}
              required
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: undefined }));
                }
              }}
              placeholder="Describe what happened, where it is located, and any safety or urgency details..."
              className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
            />
            {errors.description && (
              <p className="font-body text-body-sm text-error">{errors.description}</p>
            )}
          </div>

          {/* Category & Optional Department */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="category-field"
                className="font-label text-label-lg text-midnight-navy"
              >
                Category
              </label>
              <select
                id="category-field"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
              >
                <option value="auto">
                  {aiPreview.isEmpty
                    ? 'Auto-detect via demo AI'
                    : `Auto-detect (${aiPreview.category})`}
                </option>
                {CATEGORY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="department-field"
                className="font-label text-label-lg text-midnight-navy"
              >
                Department <span className="font-body text-body-sm text-slate-grey">(optional)</span>
              </label>
              <select
                id="department-field"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
              >
                <option value="auto">
                  {aiPreview.isEmpty
                    ? 'Auto-assign via demo AI'
                    : `Auto-assign (${aiPreview.suggestedDepartment})`}
                </option>
                {PORTAL_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Location */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="location-field" className="font-label text-label-lg text-midnight-navy">
              Location <span className="text-error">*</span>
            </label>
            <input
              id="location-field"
              type="text"
              required
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                if (errors.location) setErrors((prev) => ({ ...prev, location: undefined }));
              }}
              placeholder="e.g., North Hall · Floor 4, Room 412"
              className="w-full px-3 py-2 rounded border border-outline-strong bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
            />
            {errors.location && (
              <p className="font-body text-body-sm text-error">{errors.location}</p>
            )}
          </div>

          {/* Optional Photo Evidence */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-lg text-midnight-navy">
              Image attachment{' '}
              <span className="font-body text-body-sm text-slate-grey">(optional)</span>
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="border border-dashed border-outline-strong rounded-md p-4 flex flex-col items-center justify-center gap-2 text-center bg-cloud-white hover:bg-surface-subtle cursor-pointer transition-colors duration-state-change">
                <ImagePlus className="w-6 h-6 text-electric-blue" aria-hidden="true" />
                <span className="font-label text-label-md text-midnight-navy">
                  {attachment ? 'Replace selected photo' : 'Upload photo evidence'}
                </span>
                <span className="font-body text-body-sm text-slate-grey">
                  PNG, JPG, or WEBP up to 10 MB
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {attachment ? (
                <div className="border border-outline rounded-md p-3 bg-surface flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={attachment.previewUrl}
                      alt={`Preview of ${attachment.name}`}
                      className="w-20 h-16 object-cover rounded shrink-0 border border-outline"
                    />
                    <div className="flex flex-col min-w-0 gap-0.5">
                      <span className="font-label text-label-md text-midnight-navy truncate">
                        {attachment.name}
                      </span>
                      <span className="font-body text-body-sm text-slate-grey tabular-nums">
                        {formatFileSize(attachment.size)} · Ready to attach
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveAttachment}
                    aria-label="Remove attached image"
                    className="p-1.5 rounded text-slate-grey hover:text-midnight-navy hover:bg-surface-subtle transition-colors duration-state-change shrink-0"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="border border-outline rounded-md p-4 bg-cloud-white/60 flex items-center justify-center text-center">
                  <span className="font-body text-body-sm text-slate-grey">
                    No image selected yet. Attach a photo to preview it here.
                  </span>
                </div>
              )}
            </div>
            {attachmentError && (
              <p className="font-body text-body-sm text-error">{attachmentError}</p>
            )}
          </div>

          {/* Submit Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-outline">
            <span className="font-body text-body-sm text-slate-grey">
              Instant tracking ID generated on submit
            </span>
            <button
              type="submit"
              disabled={Boolean(submittedTicket)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label hover:bg-electric-blue-hover disabled:opacity-60 transition-colors duration-state-change shrink-0 whitespace-nowrap"
            >
              <span className="text-label-lg">
                {submittedTicket ? 'Submitted' : 'Submit complaint'}
              </span>
            </button>
          </div>

          {submittedTicket && (
            <div
              role="status"
              className="rounded-md bg-success-container text-on-success-container px-4 py-3 flex flex-wrap items-center justify-between gap-2 font-body text-body-md"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  Complaint <span className="font-mono text-mono-md">{submittedTicket.id}</span>{' '}
                  submitted and routed to {submittedTicket.department}.
                </span>
              </span>
              <Link
                to={`/complaints/${submittedTicket.id}`}
                className="font-label text-label-md underline"
              >
                View ticket
              </Link>
            </div>
          )}
        </form>

        {/* Right: Demo AI Analysis Preview */}
        <aside className="lg:col-span-5 bg-surface border border-outline rounded-md p-6 shadow-sm flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-outline">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-md bg-violet-container text-violet-strong flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col">
                <h3 className="font-title text-title-md text-midnight-navy">
                  Demo AI Analysis Preview
                </h3>
                <span className="font-body text-body-sm text-slate-grey">
                  Local rule-based triage preview
                </span>
              </div>
            </div>
            <StatusBadge
              label={aiPreview.isEmpty ? 'Awaiting input' : `${aiPreview.confidence}% match`}
              variant="ai"
            />
          </div>

          <div className="flex flex-col gap-4">
            <div className="bg-cloud-white border border-outline rounded-md p-4 flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-slate-grey">
                  {category === 'auto' ? 'Suggested category' : 'Selected category'}
                </span>
                {category !== 'auto' && (
                  <span className="font-label text-label-sm text-electric-blue">Manual choice</span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-title text-title-md text-midnight-navy">
                  {effectiveCategory}
                </span>
                <CategoryIcon className="w-5 h-5 text-violet-strong shrink-0" aria-hidden="true" />
              </div>
            </div>

            <div className="bg-cloud-white border border-outline rounded-md p-4 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-slate-grey">Suggested priority</span>
              <div className="flex items-center justify-between gap-2">
                <StatusBadge label={aiPreview.priority} />
                <span className="font-body text-body-sm text-slate-grey tabular-nums">
                  SLA target: {aiPreview.slaTarget}
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface-subtle">{aiPreview.rationale}</p>
            </div>

            <div className="bg-cloud-white border border-outline rounded-md p-4 flex flex-col gap-1">
              <span className="font-label text-label-md text-slate-grey">
                {aiPreview.isAutoAssigned ? 'Suggested department' : 'Selected department'}
              </span>
              <div className="flex items-center justify-between gap-2">
                <span className="font-title text-title-md text-midnight-navy">
                  {aiPreview.suggestedDepartment}
                </span>
                <span className="font-label text-label-md text-electric-blue">
                  {aiPreview.isAutoAssigned ? 'Auto-assign' : 'Manual selection'}
                </span>
              </div>
              <span className="font-body text-body-sm text-slate-grey">
                On-duty contact: {aiPreview.onDutyStaff}
              </span>
            </div>

            {aiPreview.duplicateCheck.hasPotentialDuplicate ? (
              <div className="bg-warning-container/70 border border-outline rounded-md p-3.5 flex items-start gap-2.5">
                <AlertTriangle
                  className="w-5 h-5 text-on-warning-container shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-1">
                  <span className="font-body text-body-sm text-on-warning-container">
                    {aiPreview.duplicateCheck.message}
                  </span>
                  {aiPreview.duplicateCheck.relatedId && (
                    <Link
                      to={`/complaints/${aiPreview.duplicateCheck.relatedId}`}
                      className="font-label text-label-md text-on-warning-container underline"
                    >
                      Inspect {aiPreview.duplicateCheck.relatedId}
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-success-container/60 border border-outline rounded-md p-3.5 flex items-center gap-2.5">
                <CheckCircle2
                  className="w-5 h-5 text-on-success-container shrink-0"
                  aria-hidden="true"
                />
                <span className="font-body text-body-sm text-on-success-container">
                  {aiPreview.duplicateCheck.message}
                </span>
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
