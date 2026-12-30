import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function MenuPage({ menu, addToCart }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const categories = ['All', 'Biryani', 'Starters', 'Main Course', 'Drinks', 'Desserts'];

  // Filter menu items by category and search box
  const filteredMenu = menu.filter((item) => {
    const matchCategory = category === 'All' || item.category === category;
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  // Load local image from public folder
  function getImgSrc(img) {
    if (img.startsWith('http')) return img;
    return '/' + img;
  }

  return (
    <div className="page">
      <h1 className="page-title">Our Food Menu</h1>
      <p className="page-subtitle">Click &quot;Add to Cart&quot; to order your favorite dish</p>

      {/* Search Box & Category Buttons */}
      <div className="menu-controls">
        <input
          type="text"
          className="search-box"
          placeholder="Search food (e.g., Biryani, Paneer)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="cat-row">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`cat-btn ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Food Cards */}
      <div className="grid-3">
        {filteredMenu.length === 0 ? (
          <p className="empty-text">No food items found.</p>
        ) : (
          filteredMenu.map((item) => (
            <div className="food-card" key={item.id}>
              <img
                src={getImgSrc(item.image)}
                alt={item.name}
                onError={(e) => { e.target.src = '/briyani.jpg'; }}
              />
              <div className="food-body">
                <span className={`badge ${item.type === 'Non-Veg' ? 'badge-nonveg' : ''}`}>
                  {item.type}
                </span>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <div className="food-bottom">
                  <span className="price">₹{item.price}</span>
                  <button className="btn btn-small" onClick={() => addToCart(item)}>
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="center-box">
        <Link to="/cart" className="btn btn-gold">Go to Cart &amp; Checkout →</Link>
      </div>
    </div>
  );
}
