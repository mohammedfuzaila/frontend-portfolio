export default function AdminImageField({
  label,
  currentUrl,
  selectedFile,
  cleared,
  onClearToggle,
  onFileChange,
  accept = 'image/*',
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-400 mb-1">{label}</label>
      {currentUrl && !selectedFile && !cleared && (
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-slate-400">
          <a href={currentUrl} target="_blank" rel="noreferrer" className="text-primary-400 underline truncate">
            View current
          </a>
          <button
            type="button"
            onClick={() => onClearToggle(true)}
            className="text-rose-400 hover:text-rose-300 font-medium flex-shrink-0"
          >
            Remove image
          </button>
        </div>
      )}
      {cleared && (
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-amber-300">
          <span>Will remove image on Save</span>
          <button
            type="button"
            onClick={() => onClearToggle(false)}
            className="text-slate-300 hover:text-white underline"
          >
            Undo
          </button>
        </div>
      )}
      <input
        type="file"
        accept={accept}
        className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-slate-800 file:text-white hover:file:bg-slate-700 cursor-pointer"
        onChange={(e) => {
          const file = e.target.files?.[0] || null
          onFileChange(file)
          if (file) onClearToggle(false)
        }}
      />
    </div>
  )
}
