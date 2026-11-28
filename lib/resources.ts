export type FieldType = 'text' | 'number' | 'date' | 'datetime' | 'select' | 'textarea' | 'ref';
export type Tone = 'danger' | 'warn' | 'success' | 'info' | 'muted';

export type Field = {
  name: string;
  label: string; // i18n key
  type: FieldType;
  required?: boolean;
  options?: string[];
  ref?: { table: string; label: string };
  table?: boolean; // show in table (default true)
  badge?: boolean;
  step?: string;
  def?: string | number;
  full?: boolean;
};

export type Row = Record<string, any>;

export type Resource = {
  key: string;
  table: string;
  title: string;
  sub: string;
  add: string;
  fields: Field[];
  search: string[];
  order: string;
  asc?: boolean;
  banner?: string;
  flag?: (row: Row) => { key: string; tone: Tone } | null;
};

export const TONES: Record<string, Tone> = {
  planning: 'info', mobilising: 'warn', active: 'success', completed: 'muted', cancelled: 'muted',
  available: 'success', deployed: 'info', on_leave: 'muted', medical_hold: 'warn', returned: 'muted',
  booked: 'muted', packed: 'info', in_transit: 'info', customs: 'warn', delivered: 'success', delayed: 'warn', lost: 'danger',
  scheduled: 'info', arrived: 'success',
  low: 'muted', medium: 'info', high: 'warn', critical: 'danger',
  open: 'danger', responding: 'warn', resolved: 'success', closed: 'muted',
};

export const TONE_CLASS: Record<Tone, string> = {
  danger: 'bg-danger/10 text-danger',
  warn: 'bg-warn/15 text-warn',
  success: 'bg-success/15 text-success',
  info: 'bg-primary-soft text-primary',
  muted: 'bg-line/60 text-muted',
};

const CATEGORIES = ['food', 'fuel', 'scientific', 'medical', 'equipment', 'shelter', 'clothing', 'communications', 'other'];
const LEVELS = ['low', 'medium', 'high', 'critical'];
const EXP_REF = { table: 'expeditions', label: 'name' };

export const RESOURCES: Record<string, Resource> = {
  expeditions: {
    key: 'expeditions', table: 'expeditions',
    title: 'res.expeditions.title', sub: 'res.expeditions.sub', add: 'res.expeditions.add',
    order: 'created_at', search: ['name', 'code', 'location', 'leader'],
    fields: [
      { name: 'name', label: 'f.name', type: 'text', required: true },
      { name: 'code', label: 'f.code', type: 'text' },
      { name: 'season', label: 'f.season', type: 'text', table: false },
      { name: 'location', label: 'f.location', type: 'text' },
      { name: 'status', label: 'f.status', type: 'select', options: ['planning', 'mobilising', 'active', 'completed', 'cancelled'], badge: true, def: 'planning', required: true },
      { name: 'start_date', label: 'f.start', type: 'date' },
      { name: 'end_date', label: 'f.end', type: 'date' },
      { name: 'leader', label: 'f.leader', type: 'text' },
      { name: 'notes', label: 'f.notes', type: 'textarea', table: false, full: true },
    ],
  },
  cargo: {
    key: 'cargo', table: 'cargo_items',
    title: 'res.cargo.title', sub: 'res.cargo.sub', add: 'res.cargo.add',
    order: 'created_at', search: ['tracking_no', 'description', 'origin', 'destination', 'current_location'],
    fields: [
      { name: 'tracking_no', label: 'f.tracking', type: 'text' },
      { name: 'description', label: 'f.desc', type: 'text', required: true },
      { name: 'expedition_id', label: 'f.expedition', type: 'ref', ref: EXP_REF, table: false },
      { name: 'category', label: 'f.category', type: 'select', options: CATEGORIES, def: 'other', required: true, table: false },
      { name: 'weight_kg', label: 'f.weight', type: 'number', step: '0.01' },
      { name: 'quantity', label: 'f.qty', type: 'number', step: '0.01', table: false },
      { name: 'origin', label: 'f.origin', type: 'text', table: false },
      { name: 'destination', label: 'f.dest', type: 'text' },
      { name: 'current_location', label: 'f.current', type: 'text', table: false },
      { name: 'priority', label: 'f.priority', type: 'select', options: ['low', 'medium', 'high', 'critical'], badge: true, def: 'medium', required: true, table: false },
      { name: 'status', label: 'f.status', type: 'select', options: ['booked', 'packed', 'in_transit', 'customs', 'delivered', 'delayed', 'lost'], badge: true, def: 'booked', required: true },
      { name: 'eta', label: 'f.eta', type: 'date' },
      { name: 'notes', label: 'f.notes', type: 'textarea', table: false, full: true },
    ],
  },
  inventory: {
    key: 'inventory', table: 'inventory_items',
    title: 'res.inventory.title', sub: 'res.inventory.sub', add: 'res.inventory.add',
    order: 'created_at', search: ['sku', 'name', 'store'],
    flag: (r) => {
      if (r.reorder_level != null && Number(r.quantity) <= Number(r.reorder_level)) return { key: 'r.lowstock', tone: 'warn' };
      if (r.expiry_date) {
        const days = (new Date(r.expiry_date).getTime() - Date.now()) / 86400000;
        if (days <= 90) return { key: 'r.expiring', tone: 'danger' };
      }
      return null;
    },
    fields: [
      { name: 'sku', label: 'f.sku', type: 'text' },
      { name: 'name', label: 'f.name', type: 'text', required: true },
      { name: 'category', label: 'f.category', type: 'select', options: CATEGORIES, def: 'other', required: true },
      { name: 'expedition_id', label: 'f.expedition', type: 'ref', ref: EXP_REF, table: false },
      { name: 'store', label: 'f.store', type: 'text' },
      { name: 'quantity', label: 'f.qty', type: 'number', step: '0.01', required: true, def: 0 },
      { name: 'unit', label: 'f.unit', type: 'text', table: false },
      { name: 'reorder_level', label: 'f.reorder', type: 'number', step: '0.01', table: false },
      { name: 'expiry_date', label: 'f.expiry', type: 'date' },
      { name: 'notes', label: 'f.notes', type: 'textarea', table: false, full: true },
    ],
  },
  personnel: {
    key: 'personnel', table: 'personnel',
    title: 'res.personnel.title', sub: 'res.personnel.sub', add: 'res.personnel.add',
    order: 'created_at', search: ['full_name', 'role', 'phone'],
    fields: [
      { name: 'full_name', label: 'f.name', type: 'text', required: true },
      { name: 'role', label: 'f.role', type: 'text' },
      { name: 'expedition_id', label: 'f.expedition', type: 'ref', ref: EXP_REF },
      { name: 'status', label: 'f.status', type: 'select', options: ['available', 'deployed', 'on_leave', 'medical_hold', 'returned'], badge: true, def: 'available', required: true },
      { name: 'medical_clearance', label: 'f.medical', type: 'date' },
      { name: 'phone', label: 'f.phone', type: 'text', table: false },
      { name: 'emergency_contact', label: 'f.emergency_contact', type: 'text', table: false },
      { name: 'notes', label: 'f.notes', type: 'textarea', table: false, full: true },
    ],
  },
  movements: {
    key: 'movements', table: 'movements',
    title: 'res.movements.title', sub: 'res.movements.sub', add: 'res.movements.add',
    order: 'depart_at', asc: false, search: ['from_location', 'to_location'],
    fields: [
      { name: 'personnel_id', label: 'f.traveller', type: 'ref', ref: { table: 'personnel', label: 'full_name' } },
      { name: 'expedition_id', label: 'f.expedition', type: 'ref', ref: EXP_REF, table: false },
      { name: 'mode', label: 'f.mode', type: 'select', options: ['ship', 'aircraft', 'helicopter', 'vehicle', 'on_foot'], def: 'ship', required: true },
      { name: 'from_location', label: 'f.from', type: 'text' },
      { name: 'to_location', label: 'f.to', type: 'text' },
      { name: 'depart_at', label: 'f.depart', type: 'datetime' },
      { name: 'arrive_at', label: 'f.arrive', type: 'datetime', table: false },
      { name: 'status', label: 'f.status', type: 'select', options: ['scheduled', 'in_transit', 'arrived', 'delayed', 'cancelled'], badge: true, def: 'scheduled', required: true },
      { name: 'notes', label: 'f.notes', type: 'textarea', table: false, full: true },
    ],
  },
  incidents: {
    key: 'incidents', table: 'incidents',
    title: 'res.incidents.title', sub: 'res.incidents.sub', add: 'res.incidents.add',
    order: 'occurred_at', asc: false, search: ['title', 'location', 'reported_by'],
    banner: 'em.banner',
    fields: [
      { name: 'title', label: 'f.title', type: 'text', required: true },
      { name: 'severity', label: 'f.severity', type: 'select', options: LEVELS, badge: true, def: 'medium', required: true },
      { name: 'status', label: 'f.status', type: 'select', options: ['open', 'responding', 'resolved', 'closed'], badge: true, def: 'open', required: true },
      { name: 'location', label: 'f.location', type: 'text' },
      { name: 'expedition_id', label: 'f.expedition', type: 'ref', ref: EXP_REF, table: false },
      { name: 'occurred_at', label: 'f.occurred', type: 'datetime' },
      { name: 'reported_by', label: 'f.reported_by', type: 'text', table: false },
      { name: 'description', label: 'f.desc', type: 'textarea', table: false, full: true },
      { name: 'response_actions', label: 'f.actions', type: 'textarea', table: false, full: true },
    ],
  },
};
