// Declarative definitions for everything the admin dashboard can manage.
// The same definitions drive the list tables, the create/edit forms and the
// server-side validation in /api/admin/[resource].

export type FieldType =
  | 'text'
  | 'textarea'
  | 'richtext'
  | 'number'
  | 'boolean'
  | 'select'
  | 'image'
  | 'images'
  | 'file'
  | 'date'
  | 'tags'
  | 'colors'
  | 'specs'
  | 'bundleItems'
  | 'slug'
  | 'email'
  | 'url'
  | 'password';

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  help?: string;
  options?: { value: string | number; label: string }[];
  optionsFrom?: 'categories' | 'products' | 'kit_levels';
  min?: number;
  max?: number;
  step?: number;
  rows?: number;
  source?: string; // for slug fields: the field to generate from
  inList?: boolean;
  render?: 'text' | 'image' | 'price' | 'badge' | 'boolean' | 'date' | 'number' | 'link' | 'rating';
  half?: boolean;
  readonly?: boolean;
}

export interface ColumnDef {
  key: string;
  label: string;
  render?: FieldDef['render'];
}

export interface ResourceAction {
  key: string;
  label: string;
  icon?: string;
  endpoint: string; // {id} is replaced with the row id
  method: 'POST' | 'DELETE';
  confirm?: string;
  permission?: 'write' | 'delete';
}

export interface ResourceDef {
  key: string;
  table: string;
  from?: string;
  select?: string;
  permission: string;
  title: string;
  singular: string;
  group: 'Catalog' | 'Sales' | 'Content' | 'People' | 'System';
  description: string;
  fields: FieldDef[];
  columns?: ColumnDef[];
  searchColumns?: string[];
  filters?: { name: string; label: string; options?: { value: string; label: string }[]; optionsFrom?: FieldDef['optionsFrom']; boolean?: boolean }[];
  defaultSort?: string;
  allowCreate?: boolean;
  allowEdit?: boolean;
  allowDelete?: boolean;
  rowActions?: ResourceAction[];
  headerActions?: ResourceAction[];
}

const activeField: FieldDef = { name: 'is_active', label: 'Visible', type: 'boolean', inList: true, render: 'boolean', half: true };
const sortField: FieldDef = { name: 'sort_order', label: 'Sort order', type: 'number', half: true, help: 'Lower numbers appear first.' };

export const RESOURCES: ResourceDef[] = [
  {
    key: 'products',
    table: 'products',
    permission: 'products',
    title: 'Products',
    singular: 'Product',
    group: 'Catalog',
    description: 'Add, edit, hide and organise every product, including prices, stock, sizes, colours and photos.',
    searchColumns: ['p.name', 'p.sku', 'p.subtitle'],
    from: 'products p LEFT JOIN categories c ON c.id = p.category_id',
    select: 'p.*, c.name AS category_name',
    defaultSort: 'p.id DESC',
    filters: [
      { name: 'category_id', label: 'Category', optionsFrom: 'categories' },
      { name: 'is_active', label: 'Visible', boolean: true },
      { name: 'is_featured', label: 'Featured', boolean: true },
    ],
    rowActions: [{ key: 'duplicate', label: 'Duplicate', icon: 'Copy', endpoint: '/api/admin/products/{id}/duplicate', method: 'POST' }],
    fields: [
      { name: 'name', label: 'Product name', type: 'text', required: true, inList: true, render: 'text' },
      { name: 'slug', label: 'URL slug', type: 'slug', source: 'name', required: true, help: 'Used in the product URL.' },
      { name: 'sku', label: 'SKU', type: 'text', required: true, inList: true, render: 'text', half: true },
      { name: 'badge', label: 'Badge', type: 'text', inList: true, render: 'badge', half: true, placeholder: 'Best Seller, Sale, New…' },
      { name: 'subtitle', label: 'Short tagline', type: 'text', placeholder: 'One line that sells it.' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 5 },
      { name: 'category_id', label: 'Category', type: 'select', optionsFrom: 'categories', inList: true, render: 'text', half: true },
      { name: 'stock', label: 'Stock level', type: 'number', min: 0, step: 1, inList: true, render: 'number', half: true },
      { name: 'price', label: 'Price', type: 'number', required: true, min: 0, step: 0.01, inList: true, render: 'price', half: true },
      { name: 'sale_price', label: 'Sale price', type: 'number', min: 0, step: 0.01, half: true, help: 'Leave empty if not on sale.' },
      { name: 'images', label: 'Photos', type: 'images', help: 'First photo is the main image. Drag to reorder.' },
      { name: 'sizes', label: 'Sizes', type: 'tags', placeholder: '10 oz, 12 oz, 14 oz', help: 'Comma separated.' },
      { name: 'colors', label: 'Colours', type: 'colors' },
      { name: 'specs', label: 'Specifications', type: 'specs' },
      { name: 'delivery_note', label: 'Delivery note', type: 'text', placeholder: 'Ships within 24 hours.' },
      { name: 'is_active', label: 'Visible in store', type: 'boolean', inList: true, render: 'boolean', half: true },
      { name: 'is_featured', label: 'Featured', type: 'boolean', half: true },
      { name: 'is_new', label: 'New arrival', type: 'boolean', half: true },
      sortField,
    ],
  },
  {
    key: 'categories',
    table: 'categories',
    permission: 'categories',
    title: 'Categories',
    singular: 'Category',
    group: 'Catalog',
    description: 'Organise the shop navigation and homepage collection tiles.',
    searchColumns: ['name', 'slug'],
    defaultSort: 'sort_order ASC',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, inList: true, render: 'text' },
      { name: 'slug', label: 'URL slug', type: 'slug', source: 'name', required: true },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
      { name: 'image', label: 'Image', type: 'image', inList: true, render: 'image' },
      activeField,
      { name: 'is_featured', label: 'Featured on homepage', type: 'boolean', half: true },
      sortField,
    ],
  },
  {
    key: 'orders',
    table: 'orders',
    permission: 'orders',
    title: 'Orders',
    singular: 'Order',
    group: 'Sales',
    description: 'Orders are managed from their own screen with status, shipping and tracking.',
    searchColumns: ['order_number', 'customer_name', 'customer_email'],
    filters: [
      {
        name: 'status',
        label: 'Status',
        options: [
          { value: 'pending', label: 'Pending' },
          { value: 'confirmed', label: 'Confirmed' },
          { value: 'shipped', label: 'Shipped' },
          { value: 'delivered', label: 'Delivered' },
          { value: 'cancelled', label: 'Cancelled' },
        ],
      },
    ],
    fields: [],
    allowCreate: false,
    allowEdit: false,
    allowDelete: false,
  },
  {
    key: 'customers',
    table: 'customers',
    from: 'customers c',
    permission: 'customers',
    title: 'Customers',
    singular: 'Customer',
    group: 'People',
    description: 'Customer accounts, contact details and lifetime value.',
    searchColumns: ['c.name', 'c.email', 'c.phone', 'c.city'],
    select: `c.*, (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS order_count,
      (SELECT COALESCE(SUM(o.total), 0) FROM orders o WHERE o.customer_id = c.id AND o.status != 'cancelled') AS total_spent`,
    defaultSort: 'c.id DESC',
    columns: [
      { key: 'name', label: 'Customer', render: 'text' },
      { key: 'email', label: 'Email', render: 'text' },
      { key: 'city', label: 'City', render: 'text' },
      { key: 'order_count', label: 'Orders', render: 'number' },
      { key: 'total_spent', label: 'Spent', render: 'price' },
      { key: 'is_active', label: 'Active', render: 'boolean' },
    ],
    fields: [
      { name: 'name', label: 'Full name', type: 'text', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true, half: true },
      { name: 'phone', label: 'Phone', type: 'text', half: true },
      { name: 'address', label: 'Address', type: 'text' },
      { name: 'city', label: 'City', type: 'text', half: true },
      { name: 'state', label: 'State / Province', type: 'text', half: true },
      { name: 'postal_code', label: 'Postal code', type: 'text', half: true },
      { name: 'country', label: 'Country', type: 'text', half: true },
      { name: 'notes', label: 'Internal notes', type: 'textarea', rows: 3 },
      { name: 'password', label: 'Set password', type: 'password', help: 'Leave empty to keep the current password.', half: true },
      { name: 'is_active', label: 'Account active', type: 'boolean', half: true },
    ],
  },
  {
    key: 'discounts',
    table: 'discounts',
    permission: 'discounts',
    title: 'Discount codes',
    singular: 'Discount code',
    group: 'Sales',
    description: 'Promo codes with percentage or fixed savings, minimum spend and usage limits.',
    searchColumns: ['code', 'description'],
    fields: [
      { name: 'code', label: 'Code', type: 'text', required: true, inList: true, render: 'badge', placeholder: 'FIGHT10' },
      { name: 'description', label: 'Description', type: 'text', inList: true, render: 'text' },
      { name: 'type', label: 'Type', type: 'select', required: true, options: [{ value: 'percent', label: 'Percentage' }, { value: 'fixed', label: 'Fixed amount' }], half: true },
      { name: 'value', label: 'Value', type: 'number', required: true, min: 0, step: 0.01, inList: true, render: 'number', half: true },
      { name: 'min_order', label: 'Minimum order', type: 'number', min: 0, step: 0.01, half: true },
      { name: 'max_uses', label: 'Max uses (0 = unlimited)', type: 'number', min: 0, step: 1, half: true },
      { name: 'used_count', label: 'Times used', type: 'number', min: 0, step: 1, inList: true, render: 'number', half: true, readonly: true },
      { name: 'starts_at', label: 'Starts', type: 'date', half: true },
      { name: 'expires_at', label: 'Expires', type: 'date', half: true },
      { name: 'is_active', label: 'Active', type: 'boolean', inList: true, render: 'boolean', half: true },
    ],
  },
  {
    key: 'campaigns',
    table: 'campaigns',
    permission: 'campaigns',
    title: 'Campaigns',
    singular: 'Campaign',
    group: 'Sales',
    description: 'Seasonal offers and promotional campaigns shown in the announcement bar, homepage and shop.',
    searchColumns: ['title', 'subtitle'],
    defaultSort: 'sort_order ASC',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, inList: true, render: 'text' },
      { name: 'subtitle', label: 'Subtitle', type: 'text', inList: true, render: 'text' },
      { name: 'badge', label: 'Badge', type: 'text', inList: true, render: 'badge', half: true },
      { name: 'placement', label: 'Placement', type: 'select', options: [{ value: 'announcement', label: 'Announcement bar' }, { value: 'home', label: 'Homepage band' }, { value: 'shop', label: 'Shop banner' }], half: true },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
      { name: 'image', label: 'Image', type: 'image', inList: true, render: 'image' },
      { name: 'cta_text', label: 'Button text', type: 'text', half: true },
      { name: 'cta_link', label: 'Button link', type: 'url', half: true },
      { name: 'discount_code', label: 'Discount code', type: 'text', half: true },
      { name: 'starts_at', label: 'Starts', type: 'date', half: true },
      { name: 'ends_at', label: 'Ends', type: 'date', half: true },
      activeField,
      sortField,
    ],
  },
  {
    key: 'bundles',
    table: 'bundles',
    permission: 'bundles',
    title: 'Bundles',
    singular: 'Bundle',
    group: 'Sales',
    description: 'Build-your-kit bundles with recommended products and bundle pricing.',
    searchColumns: ['name', 'slug'],
    defaultSort: 'sort_order ASC',
    fields: [
      { name: 'name', label: 'Bundle name', type: 'text', required: true, inList: true, render: 'text' },
      { name: 'slug', label: 'URL slug', type: 'slug', source: 'name', required: true },
      { name: 'level', label: 'Training level', type: 'select', optionsFrom: 'kit_levels', inList: true, render: 'badge', half: true },
      { name: 'discipline', label: 'Discipline', type: 'select', options: [{ value: 'boxing', label: 'Boxing' }, { value: 'kickboxing', label: 'Kickboxing' }, { value: 'mma', label: 'MMA' }], half: true },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
      { name: 'image', label: 'Image', type: 'image', inList: true, render: 'image' },
      { name: 'items', label: 'Products in bundle', type: 'bundleItems' },
      { name: 'bundle_price', label: 'Bundle price', type: 'number', required: true, min: 0, step: 0.01, inList: true, render: 'price', half: true },
      { name: 'compare_at_price', label: 'Regular total', type: 'number', min: 0, step: 0.01, half: true, readonly: true, help: 'Calculated automatically from the products.' },
      activeField,
      { name: 'is_featured', label: 'Featured', type: 'boolean', half: true },
      sortField,
    ],
  },
  {
    key: 'kit_levels',
    table: 'kit_levels',
    permission: 'kit_levels',
    title: 'Kit levels',
    singular: 'Kit level',
    group: 'Sales',
    description: 'Training levels shown in the Build Your Kit flow.',
    searchColumns: ['name'],
    defaultSort: 'sort_order ASC',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, inList: true, render: 'text' },
      { name: 'slug', label: 'Slug', type: 'slug', source: 'name', required: true },
      { name: 'tagline', label: 'Tagline', type: 'text', inList: true, render: 'text' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
      activeField,
      sortField,
    ],
  },
  {
    key: 'catalogs',
    table: 'catalogs',
    permission: 'catalogs',
    title: 'PDF catalogs',
    singular: 'Catalog',
    group: 'Catalog',
    description: 'Manage catalog titles, visibility, featured status, files and downloads.',
    searchColumns: ['title', 'description'],
    defaultSort: 'published_at DESC',
    columns: [
      { key: 'title', label: 'Catalog', render: 'text' },
      { key: 'version', label: 'Version', render: 'text' },
      { key: 'page_count', label: 'Pages', render: 'number' },
      { key: 'file_size', label: 'Size', render: 'text' },
      { key: 'download_count', label: 'Downloads', render: 'number' },
      { key: 'published_at', label: 'Published', render: 'date' },
      { key: 'is_featured', label: 'Featured', render: 'boolean' },
      { key: 'is_active', label: 'Visible', render: 'boolean' },
    ],
    rowActions: [
      { key: 'regenerate', label: 'Regenerate PDF', icon: 'RefreshCw', endpoint: '/api/admin/catalogs/{id}/regenerate', method: 'POST', confirm: 'Rebuild this catalog from the current products?' },
    ],
    headerActions: [
      { key: 'regenerate-all', label: 'Rebuild all PDFs', icon: 'RefreshCw', endpoint: '/api/admin/catalogs/regenerate-all', method: 'POST', confirm: 'Rebuild every generated catalog from the current products?' },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'slug', label: 'URL slug', type: 'slug', source: 'title', required: true },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
      { name: 'version', label: 'Version / season', type: 'text', half: true, placeholder: '2026.1' },
      { name: 'cover_image', label: 'Cover image', type: 'image', half: true },
      {
        name: 'filter',
        label: 'Products to include (generated catalogs)',
        type: 'select',
        options: [
          { value: 'all', label: 'All products' },
          { value: 'boxing-gloves', label: 'Boxing Gloves' },
          { value: 'hand-wraps', label: 'Hand Wraps' },
          { value: 'punching-bags', label: 'Punching Bags' },
          { value: 'head-guards', label: 'Head Guards' },
          { value: 'mouth-guards', label: 'Mouth Guards' },
          { value: 'apparel', label: 'Apparel' },
          { value: 'shoes', label: 'Shoes' },
          { value: 'equipment', label: 'Gym Equipment + Punching Bags' },
          { value: 'sale', label: 'Sale items' },
          { value: 'wholesale', label: 'Wholesale (trade prices)' },
        ],
        help: 'Only used when the PDF is generated. Uploaded PDFs keep their own file.',
      },
      { name: 'file', label: 'Upload PDF', type: 'file', help: 'Upload your own PDF, or leave empty and regenerate from products.' },
      { name: 'is_featured', label: 'Featured catalog', type: 'boolean', half: true },
      { name: 'is_active', label: 'Visible', type: 'boolean', half: true },
      sortField,
    ],
  },
  {
    key: 'banners',
    table: 'banners',
    permission: 'banners',
    title: 'Homepage banners',
    singular: 'Banner',
    group: 'Content',
    description: 'Hero slides and promotional banners on the homepage.',
    searchColumns: ['title', 'eyebrow'],
    defaultSort: 'sort_order ASC',
    fields: [
      { name: 'placement', label: 'Placement', type: 'select', required: true, options: [{ value: 'hero', label: 'Hero' }, { value: 'promo', label: 'Promo grid' }], inList: true, render: 'badge', half: true },
      { name: 'badge', label: 'Badge', type: 'text', half: true },
      { name: 'eyebrow', label: 'Eyebrow', type: 'text', placeholder: 'GAABA SPORT · COMBAT COLLECTION' },
      { name: 'title', label: 'Headline', type: 'text', required: true, inList: true, render: 'text' },
      { name: 'subtitle', label: 'Subtitle', type: 'textarea', rows: 3 },
      { name: 'image', label: 'Background image', type: 'image', inList: true, render: 'image' },
      { name: 'cta_text', label: 'Primary button text', type: 'text', half: true },
      { name: 'cta_link', label: 'Primary button link', type: 'url', half: true },
      { name: 'cta2_text', label: 'Secondary button text', type: 'text', half: true },
      { name: 'cta2_link', label: 'Secondary button link', type: 'url', half: true },
      activeField,
      sortField,
    ],
  },
  {
    key: 'blog',
    table: 'blog_posts',
    permission: 'blog',
    title: 'Blog & training',
    singular: 'Article',
    group: 'Content',
    description: 'Workouts, beginner guides, glove care, athlete stories and product advice.',
    searchColumns: ['title', 'excerpt', 'category'],
    defaultSort: 'published_at DESC',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, inList: true, render: 'text' },
      { name: 'slug', label: 'URL slug', type: 'slug', source: 'title', required: true },
      { name: 'excerpt', label: 'Excerpt', type: 'textarea', rows: 3 },
      { name: 'content', label: 'Content', type: 'richtext', rows: 16, help: 'Use ## for headings, - for lists, > for quotes and **bold** for emphasis.' },
      { name: 'cover_image', label: 'Cover image', type: 'image', inList: true, render: 'image' },
      { name: 'category', label: 'Category', type: 'text', inList: true, render: 'badge', half: true, placeholder: 'Workouts, Beginner Guides…' },
      { name: 'author', label: 'Author', type: 'text', half: true },
      { name: 'read_time', label: 'Read time', type: 'text', half: true, placeholder: '5 min read' },
      { name: 'published_at', label: 'Publish date', type: 'date', inList: true, render: 'date', half: true },
      { name: 'is_published', label: 'Published', type: 'boolean', inList: true, render: 'boolean', half: true },
    ],
  },
  {
    key: 'showcase',
    table: 'showcase_items',
    permission: 'showcase',
    title: 'Showcase',
    singular: 'Showcase item',
    group: 'Content',
    description: 'Fighters, trainers, gyms, events and sponsors.',
    searchColumns: ['name', 'location', 'role_title'],
    defaultSort: 'sort_order ASC',
    filters: [
      {
        name: 'type',
        label: 'Type',
        options: [
          { value: 'fighter', label: 'Fighter' },
          { value: 'trainer', label: 'Trainer' },
          { value: 'gym', label: 'Gym' },
          { value: 'event', label: 'Event' },
          { value: 'sponsor', label: 'Sponsor' },
        ],
      },
    ],
    fields: [
      { name: 'type', label: 'Type', type: 'select', required: true, options: [{ value: 'fighter', label: 'Fighter' }, { value: 'trainer', label: 'Trainer' }, { value: 'gym', label: 'Gym' }, { value: 'event', label: 'Event' }, { value: 'sponsor', label: 'Sponsor' }], inList: true, render: 'badge', half: true },
      { name: 'name', label: 'Name', type: 'text', required: true, inList: true, render: 'text', half: true },
      { name: 'role_title', label: 'Role / title', type: 'text', inList: true, render: 'text' },
      { name: 'location', label: 'Location', type: 'text', half: true },
      { name: 'event_date', label: 'Event date', type: 'date', half: true },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
      { name: 'image', label: 'Image', type: 'image', inList: true, render: 'image' },
      { name: 'link', label: 'Link', type: 'url', half: true },
      { name: 'stats', label: 'Stats / highlights', type: 'specs', half: true },
      activeField,
      { name: 'is_featured', label: 'Featured', type: 'boolean', half: true },
      sortField,
    ],
  },
  {
    key: 'faqs',
    table: 'faqs',
    permission: 'faqs',
    title: 'FAQs',
    singular: 'FAQ',
    group: 'Content',
    description: 'Frequently asked questions shown on the contact page.',
    searchColumns: ['question', 'answer'],
    defaultSort: 'sort_order ASC',
    fields: [
      { name: 'question', label: 'Question', type: 'text', required: true, inList: true, render: 'text' },
      { name: 'answer', label: 'Answer', type: 'textarea', rows: 4, inList: true, render: 'text' },
      { name: 'category', label: 'Category', type: 'text', inList: true, render: 'badge', half: true },
      activeField,
      sortField,
    ],
  },
  {
    key: 'policies',
    table: 'policies',
    permission: 'policies',
    title: 'Policies',
    singular: 'Policy',
    group: 'Content',
    description: 'Shipping, returns, privacy and terms pages linked in the footer.',
    searchColumns: ['title', 'slug'],
    defaultSort: 'sort_order ASC',
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, inList: true, render: 'text' },
      { name: 'slug', label: 'URL slug', type: 'slug', source: 'title', required: true },
      { name: 'content', label: 'Content', type: 'richtext', rows: 14 },
      activeField,
      sortField,
    ],
  },
  {
    key: 'reviews',
    table: 'reviews',
    permission: 'reviews',
    title: 'Reviews',
    singular: 'Review',
    group: 'Content',
    description: 'Approve, hide or feature customer reviews.',
    searchColumns: ['r.customer_name', 'r.title', 'r.body'],
    from: 'reviews r LEFT JOIN products p ON p.id = r.product_id',
    select: 'r.*, p.name AS product_name, p.slug AS product_slug',
    defaultSort: 'r.id DESC',
    columns: [
      { key: 'customer_name', label: 'Customer', render: 'text' },
      { key: 'product_name', label: 'Product', render: 'text' },
      { key: 'rating', label: 'Rating', render: 'rating' },
      { key: 'title', label: 'Review', render: 'text' },
      { key: 'is_approved', label: 'Approved', render: 'boolean' },
      { key: 'is_featured', label: 'Featured', render: 'boolean' },
      { key: 'created_at', label: 'Date', render: 'date' },
    ],
    filters: [{ name: 'is_approved', label: 'Approved', boolean: true }],
    fields: [
      { name: 'product_id', label: 'Product', type: 'select', optionsFrom: 'products', half: true },
      { name: 'rating', label: 'Rating (1–5)', type: 'number', min: 1, max: 5, step: 1, half: true },
      { name: 'customer_name', label: 'Customer name', type: 'text', required: true, half: true },
      { name: 'customer_email', label: 'Customer email', type: 'email', half: true },
      { name: 'title', label: 'Headline', type: 'text' },
      { name: 'body', label: 'Review', type: 'textarea', rows: 4 },
      { name: 'is_approved', label: 'Approved', type: 'boolean', half: true },
      { name: 'is_featured', label: 'Featured on homepage', type: 'boolean', half: true },
    ],
  },
  {
    key: 'messages',
    table: 'contact_messages',
    permission: 'messages',
    title: 'Messages',
    singular: 'Message',
    group: 'People',
    description: 'Enquiries from the contact form.',
    searchColumns: ['name', 'email', 'subject', 'message'],
    defaultSort: 'id DESC',
    allowCreate: false,
    fields: [
      { name: 'name', label: 'Name', type: 'text', inList: true, render: 'text', readonly: true },
      { name: 'email', label: 'Email', type: 'email', inList: true, render: 'text', readonly: true },
      { name: 'phone', label: 'Phone', type: 'text', readonly: true },
      { name: 'subject', label: 'Subject', type: 'text', inList: true, render: 'text', readonly: true },
      { name: 'message', label: 'Message', type: 'textarea', rows: 5, readonly: true },
      { name: 'status', label: 'Status', type: 'select', options: [{ value: 'new', label: 'New' }, { value: 'read', label: 'Read' }, { value: 'replied', label: 'Replied' }], inList: true, render: 'badge', half: true },
    ],
  },
  {
    key: 'newsletter',
    table: 'newsletter_subscribers',
    permission: 'newsletter',
    title: 'Newsletter',
    singular: 'Subscriber',
    group: 'People',
    description: 'Email subscribers from the homepage and footer forms.',
    searchColumns: ['email'],
    defaultSort: 'id DESC',
    allowCreate: false,
    fields: [
      { name: 'email', label: 'Email', type: 'email', required: true, inList: true, render: 'text', readonly: true },
      { name: 'is_active', label: 'Subscribed', type: 'boolean', inList: true, render: 'boolean' },
    ],
  },
  {
    key: 'admin_users',
    table: 'admin_users',
    permission: 'admin_users',
    title: 'Admin users',
    singular: 'Admin user',
    group: 'System',
    description: 'Admin accounts with roles and permissions. Owner only.',
    searchColumns: ['name', 'email'],
    defaultSort: 'id ASC',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, inList: true, render: 'text' },
      { name: 'email', label: 'Email', type: 'email', required: true, inList: true, render: 'text' },
      { name: 'role', label: 'Role', type: 'select', required: true, options: [{ value: 'owner', label: 'Owner' }, { value: 'manager', label: 'Store Manager' }, { value: 'content', label: 'Content Editor' }, { value: 'support', label: 'Support & Fulfillment' }], inList: true, render: 'badge', half: true },
      { name: 'password', label: 'Set password', type: 'password', half: true, help: 'Leave empty to keep the current password.' },
      { name: 'is_active', label: 'Active', type: 'boolean', inList: true, render: 'boolean', half: true },
    ],
  },
  {
    key: 'emails',
    table: 'email_log',
    permission: 'admin_users',
    title: 'Email outbox',
    singular: 'Email',
    group: 'System',
    description: 'Transactional emails (password resets, order updates). With SMTP configured these are also delivered.',
    searchColumns: ['to_email', 'subject', 'body'],
    defaultSort: 'id DESC',
    allowCreate: false,
    allowEdit: false,
    fields: [
      { name: 'to_email', label: 'To', type: 'email', inList: true, render: 'text', readonly: true },
      { name: 'subject', label: 'Subject', type: 'text', inList: true, render: 'text', readonly: true },
      { name: 'body', label: 'Body', type: 'textarea', rows: 10, readonly: true },
    ],
  },
];

export function getResource(key: string): ResourceDef | undefined {
  return RESOURCES.find((r) => r.key === key);
}

/** Navigation groups for the admin sidebar. */
export const ADMIN_GROUPS: { group: string; items: { key: string; label: string; href: string; icon: string }[] }[] = [
  { group: 'Overview', items: [{ key: 'dashboard', label: 'Dashboard', href: '/admin', icon: 'LayoutDashboard' }] },
  {
    group: 'Catalog',
    items: [
      { key: 'products', label: 'Products', href: '/admin/products', icon: 'Package' },
      { key: 'categories', label: 'Categories', href: '/admin/categories', icon: 'Layers' },
      { key: 'catalogs', label: 'PDF catalogs', href: '/admin/catalogs', icon: 'FileDown' },
    ],
  },
  {
    group: 'Sales',
    items: [
      { key: 'orders', label: 'Orders', href: '/admin/orders', icon: 'ShoppingBag' },
      { key: 'discounts', label: 'Discount codes', href: '/admin/discounts', icon: 'Ticket' },
      { key: 'campaigns', label: 'Campaigns', href: '/admin/campaigns', icon: 'Megaphone' },
      { key: 'bundles', label: 'Bundles', href: '/admin/bundles', icon: 'Boxes' },
      { key: 'kit_levels', label: 'Kit levels', href: '/admin/kit_levels', icon: 'Gauge' },
    ],
  },
  {
    group: 'Content',
    items: [
      { key: 'banners', label: 'Homepage banners', href: '/admin/banners', icon: 'Image' },
      { key: 'blog', label: 'Blog & training', href: '/admin/blog', icon: 'BookOpen' },
      { key: 'showcase', label: 'Showcase', href: '/admin/showcase', icon: 'Trophy' },
      { key: 'reviews', label: 'Reviews', href: '/admin/reviews', icon: 'Star' },
      { key: 'faqs', label: 'FAQs', href: '/admin/faqs', icon: 'HelpCircle' },
      { key: 'policies', label: 'Policies', href: '/admin/policies', icon: 'ShieldCheck' },
    ],
  },
  {
    group: 'People',
    items: [
      { key: 'customers', label: 'Customers', href: '/admin/customers', icon: 'Users' },
      { key: 'messages', label: 'Messages', href: '/admin/messages', icon: 'Mail' },
      { key: 'newsletter', label: 'Newsletter', href: '/admin/newsletter', icon: 'Send' },
    ],
  },
  {
    group: 'System',
    items: [
      { key: 'settings', label: 'Site settings', href: '/admin/settings', icon: 'Settings' },
      { key: 'notifications', label: 'Notifications', href: '/admin/notifications', icon: 'Bell' },
      { key: 'admin_users', label: 'Admin users', href: '/admin/admin_users', icon: 'UserCog' },
      { key: 'emails', label: 'Email outbox', href: '/admin/emails', icon: 'Inbox' },
    ],
  },
];
