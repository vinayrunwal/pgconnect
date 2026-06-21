// ============================================================
// PG Connect — Mock API Layer (replaces Supabase)
// Simulates JWT-authenticated REST API calls.
// Replace these with real fetch() calls to your Spring Boot API.
// ============================================================

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

// ---------- Token Management ----------
export const getToken = (): string | null => localStorage.getItem('pg_token');
export const setToken = (token: string) => localStorage.setItem('pg_token', token);
export const removeToken = () => localStorage.removeItem('pg_token');

export const getUser = () => {
  const raw = localStorage.getItem('pg_user');
  return raw ? JSON.parse(raw) : null;
};
export const setUser = (user: object) => localStorage.setItem('pg_user', JSON.stringify(user));
export const removeUser = () => localStorage.removeItem('pg_user');

// ---------- Base Fetcher ----------
async function apiFetch(path: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });

  if (res.status === 401 && !path.startsWith('/auth/')) {
    removeToken();
    removeUser();
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message || err?.error || 'Request failed');
  }

  if (res.status === 204) {
    return null;
  }

  return res.json();
}

const normalizeRole = (role?: string) => {
  const normalized = (role || '').toLowerCase();
  return normalized === 'student' ? 'tenant' : normalized;
};

const normalizeRoom = (room: any = {}) => ({
  ...room,
  sharing_type: room.sharing_type || room.sharingType || 'single',
  price_per_month: room.price_per_month ?? room.pricePerMonth ?? room.rent ?? 0,
  available_count: room.available_count ?? room.availableCount ?? room.availableBeds ?? 0,
  total_beds: room.total_beds ?? room.totalBeds ?? room.available_count ?? room.availableCount ?? 0,
});

const normalizeProperty = (property: any = {}) => {
  const images = Array.isArray(property.images)
    ? property.images.map((image: any) => typeof image === 'string' ? image : image.imageUrl).filter(Boolean)
    : [];
  const imageUrl = property.image_url || property.imageUrl || images[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&auto=format&fit=crop';
  const rent = property.price_per_month ?? property.pricePerMonth ?? property.rent ?? 0;
  const occupancy = (property.occupancy_type || property.occupancyType || property.genderType || 'coed').toLowerCase();
  const owner = property.owner ? {
    ...property.owner,
    name: property.owner.name || property.owner.fullName || 'Owner',
  } : { name: 'Owner', phone: '', avatar: '' };

  return {
    ...property,
    name: property.name || property.title || 'PG Listing',
    title: property.title || property.name || 'PG Listing',
    location: property.location || property.address || '',
    city: property.city || '',
    price_per_month: rent,
    rent,
    occupancy_type: occupancy,
    genderType: property.genderType || occupancy.toUpperCase(),
    image_url: imageUrl,
    images: images.length ? images : [imageUrl],
    amenities: Array.isArray(property.amenities) ? property.amenities : [],
    rooms: Array.isArray(property.rooms) ? property.rooms.map(normalizeRoom) : [],
    owner,
    rating: property.rating ?? 0,
    review_count: property.review_count ?? property.reviewCount ?? 0,
    is_verified: property.is_verified ?? property.verified ?? true,
    available: property.available ?? true,
  };
};

const normalizeProperties = (properties: any[]) => properties.map(normalizeProperty);

const toPropertyRequest = (data: any) => ({
  title: data.title || data.name,
  description: data.description,
  location: data.location || data.address,
  city: data.city,
  rent: data.rent ?? data.price_per_month,
  occupancyType: data.occupancyType || data.occupancy_type,
  available: data.available ?? true,
  imageUrl: data.imageUrl || data.image_url,
  images: data.images || [],
  rooms: Array.isArray(data.rooms) ? data.rooms.map((room: any) => ({
    sharingType: room.sharingType || room.sharing_type,
    rent: room.rent ?? room.price_per_month ?? Number(room.price || data.price_per_month || data.rent || 0),
    availableBeds: room.availableBeds ?? room.available_count ?? Number(room.count || 1),
    totalBeds: room.totalBeds ?? room.total_beds ?? Number(room.count || 1),
  })) : [],
});

// ============================================================
// MOCK DATA — Used while backend is not yet connected
// Replace the functions below with real apiFetch() calls
// ============================================================

export const MOCK_PROPERTIES = [
  {
    id: '1',
    name: 'Ramayan PG for Boys',
    location: 'Kothrud, Pune',
    city: 'Pune',
    price_per_month: 12500,
    occupancy_type: 'boys',
    rating: 4.8,
    review_count: 124,
    image_url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop',
    ],
    amenities: ['WiFi', 'AC', 'Meals', 'Laundry', 'Security'],
    available: true,
    is_verified: true,
    description: 'Premium PG accommodation for working professionals and students. Fully furnished rooms with modern amenities in a safe and peaceful environment. Walking distance from IT hubs and colleges.',
    owner: { name: 'Suresh Ramayan', phone: '+91 98765 43210', avatar: '' },
    rooms: [
      { sharing_type: 'single', price_per_month: 15000, available_count: 2 },
      { sharing_type: 'double', price_per_month: 12500, available_count: 4 },
      { sharing_type: 'triple', price_per_month: 9500, available_count: 3 },
    ],
  },
  {
    id: '2',
    name: 'Ambarnath Girls PG',
    location: 'Hinjewadi, Pune',
    city: 'Pune',
    price_per_month: 11000,
    occupancy_type: 'girls',
    rating: 4.6,
    review_count: 89,
    image_url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format&fit=crop',
    ],
    amenities: ['WiFi', 'Laundry', 'Security', 'Hot Water', 'Power Backup'],
    available: true,
    is_verified: true,
    description: 'Safe and secure accommodation exclusively for girls and women professionals. 24/7 security with CCTV surveillance. Homely food, well-maintained rooms.',
    owner: { name: 'Priya Ambarnath', phone: '+91 87654 32109', avatar: '' },
    rooms: [
      { sharing_type: 'single', price_per_month: 14000, available_count: 1 },
      { sharing_type: 'double', price_per_month: 11000, available_count: 3 },
    ],
  },
  {
    id: '3',
    name: 'Homies Co-ed PG',
    location: 'Viman Nagar, Pune',
    city: 'Pune',
    price_per_month: 13500,
    occupancy_type: 'coed',
    rating: 4.9,
    review_count: 210,
    image_url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&auto=format&fit=crop',
    ],
    amenities: ['WiFi', 'AC', 'Gym', 'Swimming Pool', 'Meals', 'Parking'],
    available: true,
    is_verified: true,
    description: 'Luxury co-living space with premium amenities. A vibrant community of working professionals. Spacious rooms, modern kitchen, recreation area, and rooftop terrace.',
    owner: { name: 'Vikram Homies', phone: '+91 76543 21098', avatar: '' },
    rooms: [
      { sharing_type: 'single', price_per_month: 18000, available_count: 3 },
      { sharing_type: 'double', price_per_month: 13500, available_count: 5 },
    ],
  },
  {
    id: '4',
    name: 'Akshata Ladies PG',
    location: 'Wakad, Pune',
    city: 'Pune',
    price_per_month: 10500,
    occupancy_type: 'girls',
    rating: 4.5,
    review_count: 67,
    image_url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format&fit=crop',
    ],
    amenities: ['WiFi', 'Meals', 'Parking', 'Power Backup', 'Security'],
    available: true,
    is_verified: false,
    description: 'Affordable and comfortable PG for ladies. Close to IT parks and metro station. All meals included with homemade food.',
    owner: { name: 'Akshata Madam', phone: '+91 65432 10987', avatar: '' },
    rooms: [
      { sharing_type: 'double', price_per_month: 10500, available_count: 6 },
      { sharing_type: 'triple', price_per_month: 8000, available_count: 4 },
    ],
  },
  {
    id: '5',
    name: 'Atlantis Premium PG',
    location: 'Baner, Pune',
    city: 'Pune',
    price_per_month: 14500,
    occupancy_type: 'coed',
    rating: 4.7,
    review_count: 156,
    image_url: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&auto=format&fit=crop',
    ],
    amenities: ['WiFi', 'AC', 'Swimming Pool', 'Gym', 'Security', 'TV'],
    available: true,
    is_verified: true,
    description: 'Premium co-living space with resort-like amenities. Private swimming pool, fully-equipped gym, and 24/7 concierge service.',
    owner: { name: 'Atlantis Group', phone: '+91 54321 09876', avatar: '' },
    rooms: [
      { sharing_type: 'single', price_per_month: 20000, available_count: 2 },
      { sharing_type: 'double', price_per_month: 14500, available_count: 4 },
    ],
  },
  {
    id: '6',
    name: 'Chintamani Boys PG',
    location: 'Kalyani Nagar, Pune',
    city: 'Pune',
    price_per_month: 11500,
    occupancy_type: 'boys',
    rating: 4.4,
    review_count: 43,
    image_url: 'https://images.unsplash.com/photo-1567767292278-a4f21aa2d36e?w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1567767292278-a4f21aa2d36e?w=800&auto=format&fit=crop',
    ],
    amenities: ['WiFi', 'AC', 'Meals', 'Laundry'],
    available: true,
    is_verified: false,
    description: 'Budget-friendly PG for working men. Clean, safe, and close to public transport. Simple vegetarian meals included.',
    owner: { name: 'Chintamani Owner', phone: '+91 43210 98765', avatar: '' },
    rooms: [
      { sharing_type: 'double', price_per_month: 11500, available_count: 3 },
      { sharing_type: 'triple', price_per_month: 8500, available_count: 5 },
    ],
  },
];

export const MOCK_REVIEWS = [
  { id: '1', property_id: '1', tenant_name: 'Aryan Mehta', rating: 5, comment: 'Excellent PG! Rooms are spacious and well-maintained. The owner is very cooperative. Food is great.', date: '2024-12-15' },
  { id: '2', property_id: '1', tenant_name: 'Riya Sharma', rating: 4, comment: 'Nice place, good security. WiFi could be a bit faster but overall a great experience.', date: '2024-11-20' },
  { id: '3', property_id: '1', tenant_name: 'Karan Patel', rating: 5, comment: 'Best PG in Kothrud! The AC rooms are amazing. Very clean and hygienic.', date: '2024-10-08' },
];

// ============================================================
// API FUNCTIONS
// ============================================================

// ----- Auth -----
export const authAPI = {
  async login(email: string, password: string) {
    const response = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    // Transform response to match frontend interface (fullName -> name)
    const user = {
      id: response.user.id,
      email: response.user.email,
      name: response.user.fullName,
      role: normalizeRole(response.user.role),
      avatar: response.user.avatar || ''
    };
    return { user, token: response.token };
  },

  async register(data: { email: string; password: string; name: string; phone: string; role: string }) {
    const requestData = {
      fullName: data.name,
      email: data.email,
      phone: data.phone,
      password: data.password,
      role: data.role.toUpperCase()
    };
    const response = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(requestData)
    });
    // Transform response to match frontend interface (fullName -> name)
    const user = {
      id: response.user.id,
      email: response.user.email,
      name: response.user.fullName,
      role: normalizeRole(response.user.role),
      avatar: response.user.avatar || ''
    };
    return { user, token: response.token };
  },

  async logout() {
    removeToken();
    removeUser();
  },
};

// ----- Properties -----
export const propertiesAPI = {
  async getAll(filters?: { location?: string; minPrice?: number; maxPrice?: number; occupancy?: string; amenities?: string[] }) {
    try {
      let results = normalizeProperties(await apiFetch('/properties', { method: 'GET' }));
      if (filters?.location) {
        const q = filters.location.toLowerCase();
        results = results.filter(p => p.location.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.city.toLowerCase().includes(q));
      }
      if (filters?.minPrice) results = results.filter(p => p.price_per_month >= (filters.minPrice ?? 0));
      if (filters?.maxPrice) results = results.filter(p => p.price_per_month <= (filters.maxPrice ?? 999999));
      if (filters?.occupancy && filters.occupancy !== 'all') results = results.filter(p => p.occupancy_type === filters.occupancy);
      return results;
    } catch (error) {
      console.error('Failed to fetch properties from backend, using mock data:', error);
      let results = [...MOCK_PROPERTIES];
      if (filters?.location) {
        const q = filters.location.toLowerCase();
        results = results.filter(p => p.location.toLowerCase().includes(q) || p.name.toLowerCase().includes(q));
      }
      if (filters?.minPrice) results = results.filter(p => p.price_per_month >= (filters.minPrice ?? 0));
      if (filters?.maxPrice) results = results.filter(p => p.price_per_month <= (filters.maxPrice ?? 999999));
      if (filters?.occupancy && filters.occupancy !== 'all') results = results.filter(p => p.occupancy_type === filters.occupancy);
      return results;
    }
  },

  async getById(id: string) {
    try {
      return normalizeProperty(await apiFetch(`/properties/${id}`, { method: 'GET' }));
    } catch (error) {
      console.error('Failed to fetch property from backend, using mock data:', error);
      const property = MOCK_PROPERTIES.find(p => p.id === id);
      if (!property) throw new Error('Property not found');
      return property;
    }
  },

  async create(data: object) {
    return normalizeProperty(await apiFetch('/properties', { method: 'POST', body: JSON.stringify(toPropertyRequest(data)) }));
  },

  async getSimilar(city: string, excludeId: string) {
    try {
      const properties = normalizeProperties(await apiFetch('/properties', { method: 'GET' }));
      return properties.filter(p => p.city === city && p.id !== excludeId).slice(0, 3);
    } catch (error) {
      console.error('Failed to fetch similar properties from backend, using mock data:', error);
      return MOCK_PROPERTIES.filter(p => p.id !== excludeId).slice(0, 3);
    }
  },

  async getMyProperties() {
    try {
      return normalizeProperties(await apiFetch('/properties/my', { method: 'GET' }));
    } catch (error) {
      console.error('Failed to fetch owner properties from backend, using mock data:', error);
      return [];
    }
  },

  async update(id: string, data: object) {
    return normalizeProperty(await apiFetch(`/properties/${id}`, { method: 'PUT', body: JSON.stringify(toPropertyRequest(data)) }));
  },

  async delete(id: string) {
    return apiFetch(`/properties/${id}`, { method: 'DELETE' });
  },
};

// ----- Reviews -----
export const reviewsAPI = {
  async getByProperty(propertyId: string) {
    try {
      return await apiFetch(`/reviews?propertyId=${propertyId}`, { method: 'GET' });
    } catch (error) {
      console.error('Failed to fetch reviews from backend, using mock data:', error);
      return MOCK_REVIEWS.filter(r => r.property_id === propertyId);
    }
  },

  async create(data: { property_id: string; rating: number; comment: string }) {
    return apiFetch('/reviews', { method: 'POST', body: JSON.stringify(data) });
  },
};

// ----- Bookings -----
export const bookingsAPI = {
  async create(data: object) {
    return apiFetch('/bookings', { method: 'POST', body: JSON.stringify(data) });
  },

  async getMyBookings() {
    try {
      return await apiFetch('/bookings/my', { method: 'GET' });
    } catch (error) {
      console.error('Failed to fetch bookings from backend, using mock data:', error);
      return [
        { id: 'bk1', property_name: 'Sunshine Residency', location: 'Kothrud, Pune', status: 'confirmed', move_in_date: '2024-02-01', rent: 12500, image: MOCK_PROPERTIES[0].image_url },
      ];
    }
  },
};

// ----- Images -----
export const imagesAPI = {
  async upload(file: File) {
    // Real implementation: POST to /api/images/upload (multipart)
    // The backend uploads to Cloudinary and returns the URL
    await new Promise(r => setTimeout(r, 1500));
    const mockUrl = URL.createObjectURL(file);
    return { url: mockUrl, public_id: 'mock_' + Date.now() };
  },
};

export { apiFetch };
