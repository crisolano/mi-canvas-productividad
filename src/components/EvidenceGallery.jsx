import { useEffect, useMemo, useRef, useState } from "react";
import * as db from "../lib/db";
import { formatFullDate } from "../lib/dateUtils";
import { capitalize } from "../lib/textUtils";
import ImageViewer from "./ImageViewer";
import "./EvidenceGallery.css";

export default function EvidenceGallery() {
  const [evidences, setEvidences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewer, setViewer] = useState(null);
  const urlsRef = useRef(new Map());

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    db.getAllEvidences().then((records) => {
      if (cancelled) return;
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      urlsRef.current = new Map();
      const withUrls = records
        .slice()
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .map((record) => {
          const url = URL.createObjectURL(record.blob);
          urlsRef.current.set(record.id, url);
          return { ...record, url };
        });
      setEvidences(withUrls);
      setLoading(false);
    });
    return () => {
      cancelled = true;
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const groups = useMemo(() => {
    const map = new Map();
    evidences.forEach((item) => {
      if (!map.has(item.date)) map.set(item.date, []);
      map.get(item.date).push(item);
    });
    return Array.from(map.entries()).sort(([a], [b]) => (a < b ? 1 : -1));
  }, [evidences]);

  return (
    <section className="evidence-gallery">
      <h1 className="evidence-gallery__title">Mis evidencias</h1>

      {loading && <p className="evidence-gallery__empty">Cargando evidencias…</p>}

      {!loading && evidences.length === 0 && (
        <div className="evidence-gallery__empty card">
          <p>Aún no has cargado evidencias fotográficas. Súbelas desde el registro de un día.</p>
        </div>
      )}

      {groups.map(([date, items]) => (
        <div className="evidence-gallery__group" key={date}>
          <h2 className="evidence-gallery__date">{capitalize(formatFullDate(date))}</h2>
          <div className="evidence-gallery__grid">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                className="evidence-gallery__thumb"
                onClick={() => setViewer({ items, index: items.indexOf(item) })}
                aria-label={`Ver evidencia ${item.name}`}
              >
                <img src={item.url} alt={item.name} loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      ))}

      {viewer && (
        <ImageViewer
          items={viewer.items}
          index={viewer.index}
          onClose={() => setViewer(null)}
          onNavigate={(index) => setViewer((v) => ({ ...v, index }))}
        />
      )}
    </section>
  );
}
