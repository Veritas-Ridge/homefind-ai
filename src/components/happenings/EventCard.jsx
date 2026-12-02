import React from 'react';
import { MapPin, Clock, Navigation, ExternalLink, Pencil, EyeOff, Ticket } from 'lucide-react';
import { categoryMeta, directionsUrl, formatEventDates, isOngoing } from '@/lib/localEvents';

export default function EventCard({ event, selected, onSelect, onEdit, distanceMiles }) {
  const meta = categoryMeta(event.category);
  const live = isOngoing(event);

  return (
    <article
      onClick={() => onSelect?.(event.id)}
      className={`group relative rounded-xl border bg-card p-4 cursor-pointer transition-shadow hover:shadow-md ${
        selected ? 'border-primary ring-2 ring-primary/30' : 'border-border'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className="h-11 w-11 rounded-full flex items-center justify-center text-xl flex-shrink-0"
          style={{ background: `${meta.color}18` }}
          aria-hidden="true"
        >
          {meta.emoji}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-0.5">
            <span className="text-[11px] font-bold uppercase tracking-wide" style={{ color: meta.color }}>
              {meta.label}
            </span>
            {live && (
              <span className="text-[11px] font-bold uppercase tracking-wide text-[var(--crandell-status-active)]">
                · Happening now
              </span>
            )}
            {!event.is_published && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-amber-700">
                <EyeOff className="h-3 w-3" /> Draft
              </span>
            )}
          </div>

          <h3 className="text-base font-bold text-foreground leading-snug">{event.title}</h3>

          <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 flex-shrink-0" />
            <span>{formatEventDates(event)}{event.hours ? ` · ${event.hours}` : ''}</span>
          </p>

          {(event.venue_name || event.address) && (
            <p className="text-sm text-foreground mt-1 flex items-start gap-1.5">
              <MapPin className="h-3.5 w-3.5 flex-shrink-0 mt-[3px]" />
              <span>
                {event.venue_name && <span className="font-semibold">{event.venue_name}</span>}
                {event.venue_name && event.address && <br />}
                {event.address}
                {distanceMiles != null && (
                  <span className="text-muted-foreground"> · {distanceMiles < 1 ? '<1' : Math.round(distanceMiles)} mi</span>
                )}
              </span>
            </p>
          )}

          {event.description && (
            <p className="text-sm text-muted-foreground mt-2 line-clamp-3">{event.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-sm">
            {event.cost && (
              <span className="inline-flex items-center gap-1 text-foreground">
                <Ticket className="h-3.5 w-3.5" /> {event.cost}
              </span>
            )}
            <a
              href={directionsUrl(event)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
            >
              <Navigation className="h-3.5 w-3.5" /> Directions
            </a>
            {event.url && (
              <a
                href={event.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Details
              </a>
            )}
          </div>
        </div>

        {onEdit && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onEdit(event); }}
            className="p-2 rounded-full hover:bg-muted text-muted-foreground"
            aria-label={`Edit ${event.title}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
        )}
      </div>
    </article>
  );
}
