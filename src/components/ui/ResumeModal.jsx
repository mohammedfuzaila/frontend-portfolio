import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  X, Download, Printer, ExternalLink, ZoomIn, ZoomOut,
  RotateCcw, ChevronLeft, ChevronRight, Loader2, FileText
} from 'lucide-react'
import * as pdfjsLib from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { trackEvent } from '../../api'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

function PdfPageCanvas({ pdfDoc, pageNumber, targetWidth, zoom, scrollRoot, onVisible }) {
  const cardRef = useRef(null)
  const canvasRef = useRef(null)
  const [rendered, setRendered] = useState(false)

  useEffect(() => {
    const el = cardRef.current
    const rootEl = scrollRoot?.current
    if (!el || !rootEl) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
            onVisible(pageNumber)
          }
        }
      },
      { root: rootEl, threshold: [0.45, 0.7] }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [pageNumber, scrollRoot, onVisible])

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current || !targetWidth) return
    let cancelled = false
    let renderTask = null

    pdfDoc
      .getPage(pageNumber)
      .then((page) => {
        if (cancelled || !canvasRef.current) return
        const canvas = canvasRef.current
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const baseViewport = page.getViewport({ scale: 1 })
        const fitWidth = Math.max(260, Math.min(targetWidth, 920) * zoom)
        const scale = fitWidth / baseViewport.width
        const viewport = page.getViewport({ scale })

        canvas.style.width = `${Math.floor(viewport.width)}px`
        canvas.style.height = `${Math.floor(viewport.height)}px`
        canvas.width = Math.floor(viewport.width * dpr)
        canvas.height = Math.floor(viewport.height * dpr)

        renderTask = page.render({
          canvas,
          viewport,
          transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
        })
        return renderTask.promise
      })
      .then(() => {
        if (!cancelled) setRendered(true)
      })
      .catch((err) => {
        if (err?.name !== 'RenderingCancelledException') {
          // Swallow cancellation cleanly; PDF errors are caught at document level
        }
      })

    return () => {
      cancelled = true
      if (renderTask) {
        try {
          renderTask.cancel()
        } catch {
          // Ignore cancel errors on unmount
        }
      }
    }
  }, [pdfDoc, pageNumber, targetWidth, zoom])

  return (
    <div
      ref={cardRef}
      data-pdf-page={pageNumber}
      className="flex flex-col items-center gap-2.5 w-full"
    >
      <div className="glass-card rounded-2xl overflow-hidden shadow-2xl border border-[var(--border)] backdrop-blur-none relative max-w-full">
        <div className="h-1 w-full bg-gradient-to-r from-[var(--primary)] via-[var(--accent-teal)] to-[var(--accent-violet)] resume-modal-toolbar" />
        <div className="bg-white overflow-x-auto">
          <canvas
            ref={canvasRef}
            aria-label={`Resume page ${pageNumber}`}
            className={`block transition-opacity duration-200 ${rendered ? 'opacity-100' : 'opacity-0'}`}
          />
        </div>
      </div>
      <span className="resume-modal-toolbar text-[11px] font-mono text-[var(--text-muted)]">
        Page {pageNumber}
      </span>
    </div>
  )
}

export default function ResumeModal({
  onClose,
  resumeUrl = '/resume.pdf',
  heroData,
}) {
  const scrollContainerRef = useRef(null)
  const prevOverflowRef = useRef('')
  const [pdfDoc, setPdfDoc] = useState(null)
  const [numPages, setNumPages] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [containerWidth, setContainerWidth] = useState(860)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const handleClose = useCallback(() => {
    document.body.style.overflow = prevOverflowRef.current
    onClose()
  }, [onClose])

  useEffect(() => {
    prevOverflowRef.current = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflowRef.current
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [handleClose])

  useEffect(() => {
    const el = scrollContainerRef.current
    if (!el) return

    const updateWidth = () => {
      const padded = el.clientWidth - (window.innerWidth < 640 ? 24 : 64)
      setContainerWidth(Math.max(260, Math.min(padded, 920)))
    }
    updateWidth()

    const ro = new ResizeObserver(updateWidth)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    let cancelled = false
    let activeDoc = null
    const task = pdfjsLib.getDocument({ url: resumeUrl })

    task.promise
      .then((doc) => {
        if (cancelled) {
          if (typeof doc?.cleanup === 'function') {
            Promise.resolve(doc.cleanup()).catch(() => {})
          }
          return
        }
        activeDoc = doc
        setPdfDoc(doc)
        setNumPages(doc.numPages)
        setCurrentPage(1)
        setError(false)
        setLoading(false)
      })
      .catch(() => {
        if (!cancelled) {
          setError(true)
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
      if (typeof task?.destroy === 'function') {
        Promise.resolve(task.destroy()).catch(() => {})
      }
      if (typeof activeDoc?.cleanup === 'function') {
        Promise.resolve(activeDoc.cleanup()).catch(() => {})
      }
    }
  }, [resumeUrl])

  const jumpToPage = (pageNum) => {
    const clamped = Math.max(1, Math.min(numPages, pageNum))
    const target = scrollContainerRef.current?.querySelector(`[data-pdf-page="${clamped}"]`)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setCurrentPage(clamped)
    }
  }

  const handlePrint = () => {
    trackEvent('resume_print', 'hero_preview_modal')
    document.body.classList.add('printing-resume')
    window.print()
    setTimeout(() => document.body.classList.remove('printing-resume'), 500)
  }

  const candidateName = heroData?.name || 'Anaikar Mohammed Fuzail'

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="resume-modal-root fixed inset-0 z-[100] flex flex-col bg-[var(--bg-primary)]"
      role="dialog"
      aria-modal="true"
      aria-label="Resume Preview"
    >
      {/* Custom portfolio-styled sticky top bar */}
      <header className="resume-modal-toolbar sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg-secondary)] px-3 sm:px-8 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2 sm:gap-3 shadow-md">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--success-color)] animate-pulse motion-reduce:animate-none" />
            <span className="font-display font-black text-sm sm:text-base text-[var(--text-primary)] tracking-tight">
              fuzail
              <span className="text-[10px] font-mono font-bold text-[var(--primary)] bg-[var(--primary)]/10 border border-[var(--primary)]/25 px-1.5 py-0.5 rounded ml-1">
                .pdf
              </span>
            </span>
          </div>
          <span className="hidden md:inline text-xs font-medium text-[var(--text-secondary)] border-l border-[var(--border)] pl-3 truncate max-w-[260px]">
            {candidateName} — Resume
          </span>
        </div>

        {/* Center custom PDF pagination & zoom capsule */}
        {numPages > 0 && !error && (
          <div className="flex items-center gap-1 rounded-full bg-[var(--bg-primary)]/85 border border-[var(--border)] px-2 py-0.5 sm:py-1 text-xs">
            <button
              type="button"
              onClick={() => jumpToPage(currentPage - 1)}
              disabled={currentPage <= 1}
              aria-label="Previous PDF page"
              className="p-1 sm:p-1.5 rounded-full text-[var(--text-secondary)] hover:text-[var(--primary)] disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-1 font-mono text-[11px] font-semibold text-[var(--text-primary)] tabular-nums whitespace-nowrap">
              Page {currentPage} / {numPages}
            </span>
            <button
              type="button"
              onClick={() => jumpToPage(currentPage + 1)}
              disabled={currentPage >= numPages}
              aria-label="Next PDF page"
              className="p-1 sm:p-1.5 rounded-full text-[var(--text-secondary)] hover:text-[var(--primary)] disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <span className="h-3.5 w-px bg-[var(--border)] mx-0.5" />

            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
              aria-label="Zoom out PDF"
              className="p-1 sm:p-1.5 rounded-full text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors inline-flex"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-1 font-mono text-[11px] text-[var(--text-secondary)] tabular-nums inline-block">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
              aria-label="Zoom in PDF"
              className="p-1 sm:p-1.5 rounded-full text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors inline-flex"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            {zoom !== 1 && (
              <button
                type="button"
                onClick={() => setZoom(1)}
                aria-label="Reset PDF zoom"
                className="p-1 sm:p-1.5 rounded-full text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors inline-flex"
                title="Fit width"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="btn-ghost !px-3.5 !py-2 text-xs border border-[var(--border)] hover:border-[var(--primary)]/40"
            aria-label="Print resume"
          >
            <Printer className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span className="hidden sm:inline">Print</span>
          </button>
          <a
            href={resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-ghost !px-3.5 !py-2 text-xs border border-[var(--border)] hover:border-[var(--primary)]/40"
            aria-label="Open PDF in new tab"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span className="hidden sm:inline">Open</span>
          </a>
          <a
            href={resumeUrl}
            download="Anaikar_Mohammed_Fuzail_Resume.pdf"
            target="_blank"
            rel="noreferrer"
            onClick={() => trackEvent('resume_download', 'hero_preview_modal')}
            className="btn-primary !px-4 !py-2 text-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </a>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close resume preview"
            title="Close (Esc)"
            className="w-9 h-9 rounded-full border border-[var(--border)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--primary)] hover:border-[var(--primary)]/50 flex items-center justify-center transition-colors ml-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Full-screen scrollable custom PDF canvas stage */}
      <div
        ref={scrollContainerRef}
        className="resume-modal-scroll flex-1 overflow-y-auto px-3 sm:px-8 py-6 sm:py-8"
      >
        {loading && (
          <div className="h-full min-h-[50vh] flex flex-col items-center justify-center gap-4 text-[var(--text-secondary)]">
            <Loader2 className="w-8 h-8 text-[var(--primary)] animate-spin motion-reduce:animate-none" />
            <p className="text-sm font-medium">Rendering Resume PDF…</p>
          </div>
        )}

        {!loading && error && (
          <div className="max-w-lg mx-auto mt-16 glass-card rounded-3xl p-8 text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--primary)]/10 border border-[var(--primary)]/30 flex items-center justify-center text-[var(--primary)]">
              <FileText className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display font-bold text-xl text-[var(--text-primary)]">
                Resume PDF Ready
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Inline PDF rendering could not load from this origin. You can open or download the PDF directly below.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href={resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary text-xs"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open PDF</span>
              </a>
              <a
                href={resumeUrl}
                download="Anaikar_Mohammed_Fuzail_Resume.pdf"
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent('resume_download', 'hero_preview_fallback')}
                className="btn-primary text-xs"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
              </a>
            </div>
          </div>
        )}

        {!loading && !error && pdfDoc && (
          <div className="max-w-[1000px] mx-auto flex flex-col items-center gap-8 pb-6">
            {Array.from({ length: numPages }, (_, idx) => (
              <PdfPageCanvas
                key={`${resumeUrl}-${idx + 1}`}
                pdfDoc={pdfDoc}
                pageNumber={idx + 1}
                targetWidth={containerWidth}
                zoom={zoom}
                scrollRoot={scrollContainerRef}
                onVisible={setCurrentPage}
              />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}
