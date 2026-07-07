/**
 * Domain model for a Product.
 * We map the free JSONPlaceholder `/posts` endpoint into this shape so the
 * app has a realistic, typed domain object to work with.
 */
export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
}

/** Shape returned by the JSONPlaceholder `/posts` endpoint. */
export interface RawPost {
  id: number;
  userId: number;
  title: string;
  body: string;
}
