export interface Product {
  id: number
  name: string
  subtitle: string
  description: string
  price: number
  image: string
  badge?: string
}

export const products: Product[] = [
  {
    id: 1,
    name: 'Ethiopian Yirgacheffe',
    subtitle: 'Single Origin Beans',
    description: 'Bright and floral with notes of jasmine, blueberry, and lemon zest. Light roast, 250g.',
    price: 18.90,
    image: 'https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&w=600',
    badge: 'Bestseller',
  },
  {
    id: 2,
    name: 'Cold Brew Starter Kit',
    subtitle: 'Everything you need',
    description: 'Premium cold brew kit with a 1L mason jar, fine mesh filter, and our house blend coarse grind.',
    price: 34.50,
    image: 'https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=600',
    badge: 'New',
  },
  {
    id: 3,
    name: 'Ceramic Pour-Over Set',
    subtitle: 'Handcrafted stoneware',
    description: 'Minimalist pour-over dripper with matching cup in matte white. Includes 40 paper filters.',
    price: 52.00,
    image: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=600',
  },
  {
    id: 4,
    name: 'Manual Burr Grinder',
    subtitle: 'Precision hand-ground coffee',
    description: 'Stainless steel conical burr grinder with 18 grind settings. Portable, durable, easy to clean.',
    price: 89.00,
    image: 'https://images.pexels.com/photos/894695/pexels-photo-894695.jpeg?auto=compress&cs=tinysrgb&w=600',
  },
  {
    id: 5,
    name: 'Ceremonial Matcha',
    subtitle: 'Organic Japanese Uji',
    description: 'First harvest ceremonial grade matcha from Uji, Kyoto. Rich umami, vibrant green, 40g tin.',
    price: 24.90,
    image: 'https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg?auto=compress&cs=tinysrgb&w=600',
    badge: 'Organic',
  },
  {
    id: 6,
    name: 'Grove Travel Mug',
    subtitle: 'Double-wall insulated',
    description: 'Keeps your drink hot for 8 hours or cold for 12. Leak-proof lid, 350ml, BPA-free.',
    price: 28.00,
    image: 'https://images.pexels.com/photos/374757/pexels-photo-374757.jpeg?auto=compress&cs=tinysrgb&w=600',
  },
]
