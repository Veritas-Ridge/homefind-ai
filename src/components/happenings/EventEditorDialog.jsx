import React, { useEffect, useState } from 'react';
import { supabase } from '@/api/supabaseClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/use-toast';
import { Loader2, MapPin, Trash2 } from 'lucide-react';
import { CITY_CENTERS, EVENT_CATEGORIES, geocodeAddress, todayInPhoenix } from '@/lib/localEvents';

const EMPTY = {
  title: '', category: 'event', city: '', venue_name: '', address: '',
  latitude: '', longitude: '', start_date: '', end_date: '', hours: '',
  cost: '', description: '', url: '', image_url: '', is_featured: false, is_published: true,
};

const FIELDS = Object.keys(EMPTY);

// Admin only: add, edit, or delete a local event. RLS is the real guard; this
// dialog is only rendered for admins.
export default function EventEditorDialog({ open, onOpenChange, event, defaultCity, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const isEdit = !!event?.id;

  useEffect(() => {
    if (!open) return;
    if (event) {
      const next = { ...EMPTY };
      FIELDS.forEach((k) => { if (event[k] != null) next[k] = event[k]; });
      setForm(next);
    } else {
      setForm({ ...EMPTY, city: defaultCity || '', start_date: todayInPhoenix() });
    }
  }, [open, event, defaultCity]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e?.target ? e.target.value : e }));

  const locate = async () => {
    const q = [form.address, form.city && !form.address.includes(form.city) ? `${form.city}, AZ` : ''].filter(Boolean).join(', ');
    if (!q) return;
    setLocating(true);
    try {
      const hit = await geocodeAddress(q);
      if (hit) {
        setForm((f) => ({ ...f, ...hit }));
        toast({ title: 'Pinned on the map', description: `${hit.latitude}, ${hit.longitude}` });
      } else {
        toast({ title: 'Address not found', description: 'Check the address, or paste coordinates from Google Maps.', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'Lookup failed', description: err.message, variant: 'destructive' });
    } finally {
      setLocating(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.city.trim() || !form.start_date) {
      toast({ title: 'Title, city, and start date are required', variant: 'destructive' });
      return;
    }
    if (form.end_date && form.end_date < form.start_date) {
      toast({ title: 'End date is before the start date', variant: 'destructive' });
      return;
    }
    const num = (v) => (v === '' || v == null ? null : Number(v));
    const str = (v) => (typeof v === 'string' ? v.trim() || null : v);
    const row = {
      title: form.title.trim(),
      category: form.category,
      city: form.city.trim(),
      venue_name: str(form.venue_name),
      address: str(form.address),
      latitude: num(form.latitude),
      longitude: num(form.longitude),
      start_date: form.start_date,
      end_date: form.end_date || null,
      hours: str(form.hours),
      cost: str(form.cost),
      description: str(form.description),
      url: str(form.url),
      image_url: str(form.image_url),
      is_featured: !!form.is_featured,
      is_published: !!form.is_published,
    };

    setSaving(true);
    const { error } = isEdit
      ? await supabase.from('local_events').update(row).eq('id', event.id)
      : await supabase.from('local_events').insert(row);
    setSaving(false);

    if (error) {
      toast({ title: 'Could not save', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: isEdit ? 'Event updated' : 'Event added' });
    onSaved?.();
    onOpenChange(false);
  };

  const remove = async () => {
    if (!isEdit || !window.confirm(`Delete "${event.title}"?`)) return;
    setSaving(true);
    const { error } = await supabase.from('local_events').delete().eq('id', event.id);
    setSaving(false);
    if (error) {
      toast({ title: 'Could not delete', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Event deleted' });
    onSaved?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit event' : 'Add an event'}</DialogTitle>
          <DialogDescription>Shows on the Happenings page for everyone once published.</DialogDescription>
        </DialogHeader>

        <form onSubmit={save} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="evt-title">Title *</Label>
            <Input id="evt-title" value={form.title} onChange={set('title')} placeholder="Mesa Arizona Temple Christmas Lights" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="evt-category">Category</Label>
            <select
              id="evt-category"
              value={form.category}
              onChange={set('category')}
              className="flex h-10 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              {Object.entries(EVENT_CATEGORIES).map(([key, meta]) => (
                <option key={key} value={key}>{meta.emoji} {meta.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="evt-city">City *</Label>
            <Input id="evt-city" list="evt-city-options" value={form.city} onChange={set('city')} placeholder="Queen Creek" />
            <datalist id="evt-city-options">
              {Object.keys(CITY_CENTERS).map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="evt-start">Start date *</Label>
            <Input id="evt-start" type="date" value={form.start_date} onChange={set('start_date')} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="evt-end">End date <span className="text-muted-foreground font-normal">(multi day)</span></Label>
            <Input id="evt-end" type="date" value={form.end_date || ''} onChange={set('end_date')} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="evt-hours">Hours</Label>
            <Input id="evt-hours" value={form.hours} onChange={set('hours')} placeholder="5 to 10 PM nightly" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="evt-cost">Cost</Label>
            <Input id="evt-cost" value={form.cost} onChange={set('cost')} placeholder="Free" />
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="evt-venue">Venue or neighborhood</Label>
            <Input id="evt-venue" value={form.venue_name} onChange={set('venue_name')} placeholder="Founders' Park" />
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="evt-address">Address</Label>
            <div className="flex gap-2">
              <Input id="evt-address" value={form.address} onChange={set('address')} placeholder="22407 S Ellsworth Rd, Queen Creek, AZ 85142" />
              <Button type="button" variant="outline" onClick={locate} disabled={locating || (!form.address && !form.city)}>
                {locating ? <Loader2 className="animate-spin" /> : <MapPin />} Find on map
              </Button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="evt-lat">Latitude</Label>
            <Input id="evt-lat" inputMode="decimal" value={form.latitude} onChange={set('latitude')} placeholder="33.2487" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="evt-lng">Longitude</Label>
            <Input id="evt-lng" inputMode="decimal" value={form.longitude} onChange={set('longitude')} placeholder="-111.6343" />
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="evt-desc">Description</Label>
            <Textarea id="evt-desc" rows={3} value={form.description} onChange={set('description')} />
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="evt-url">Link</Label>
            <Input id="evt-url" type="url" value={form.url} onChange={set('url')} placeholder="https://" />
          </div>

          <div className="flex items-center gap-3">
            <Switch id="evt-published" checked={form.is_published} onCheckedChange={set('is_published')} />
            <Label htmlFor="evt-published">Published</Label>
          </div>
          <div className="flex items-center gap-3">
            <Switch id="evt-featured" checked={form.is_featured} onCheckedChange={set('is_featured')} />
            <Label htmlFor="evt-featured">Feature on the home page</Label>
          </div>

          <DialogFooter className="sm:col-span-2 gap-2 sm:justify-between pt-2">
            {isEdit ? (
              <Button type="button" variant="ghost" onClick={remove} disabled={saving} className="text-destructive hover:text-destructive">
                <Trash2 /> Delete
              </Button>
            ) : <span />}
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" variant="brandBlue" disabled={saving}>
                {saving && <Loader2 className="animate-spin" />} {isEdit ? 'Save changes' : 'Add event'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
