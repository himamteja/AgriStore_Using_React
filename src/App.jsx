import ProductCard from "./components/ProductCard";
import product from "./components/productMap";
import Modal from "./components/Modal";
import AuthForms from "./components/AuthForms";
import LeafParticles from "./components/LeafParticle";
import { useState, useEffect } from "react";
import "./App.css";

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem("cartItems");
    return saved ? JSON.parse(saved) : [];
  });
  const [wishlistItems, setWishlistItems] = useState(() => {
    const saved = localStorage.getItem("wishlistItems");
    return saved ? JSON.parse(saved) : [];
  });

  // Search state
  const [searchTerm, setSearchTerm] = useState(""); // Input value
  const [activeSearch, setActiveSearch] = useState(""); // Filter value

  // Filter state
  const [selectedBrand, setSelectedBrand] = useState("All Brands");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showModal, setShowModal] = useState(null); // 'cart', 'wishlist', or null

  const allBrands = [...new Set(product.map((item) => item.brand))];
  const [sortBy, setSortBy] = useState("default");

  // Auth State
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("currentUser");
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem("usersDB");
    return saved ? JSON.parse(saved) : [];
  });

  // Persist User State
  useEffect(() => {
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem("usersDB", JSON.stringify(users));
  }, [users]);

  // Auth Handlers
  const handleRegister = (newUser) => {
    const updatedUsers = [...users, { ...newUser, lastLogin: "Never" }];
    setUsers(updatedUsers);
    return true;
  };

  const handleLogin = (user) => {
    // Update last login
    const date = new Date().toLocaleString();
    const updatedUser = { ...user, lastLogin: date };

    // Update in DB
    const otherUsers = users.filter(u => u.email !== user.email);
    setUsers([...otherUsers, updatedUser]);

    setCurrentUser(updatedUser);
    return true;
  };

  const handleLogout = () => {
    setShowModal("logout-confirm");
  };

  const confirmLogout = () => {
    setCurrentUser(null);
    setShowModal(null);
    setMenuOpen(false);
  };

  // Protected Action Helper
  const authorizedAction = (action) => {
    if (!currentUser) {
      setShowModal("login-required");
      return;
    }
    action();
  };

  function handleAddToCart(product) {
    authorizedAction(() => {
      const isInCart = cartItems.find((item) => item.id === product.id);
      if (isInCart) {
        setCartItems(
          cartItems.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        );
      } else {
        setCartItems([...cartItems, { ...product, quantity: 1 }]);
      }
      alert("Added to cart!");
    });
  }

  function handleRemoveFromCart(id) {
    setCartItems(cartItems.filter((item) => item.id !== id));
  }

  function handleSearchAction() {
    setActiveSearch(searchTerm);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      handleSearchAction();
    }
  }

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem("wishlistItems", JSON.stringify(wishlistItems));
  }, [wishlistItems]);

  function handleToggleWishlist(productId) {
    authorizedAction(() => {
      if (wishlistItems.includes(productId)) {
        setWishlistItems(wishlistItems.filter((id) => id !== productId));
      } else {
        setWishlistItems([...wishlistItems, productId]);
      }
    });
  }

  // STEP 1: Filter products based on search and brand
  // STEP 1: Filter products based on search, brand, and category
  let filteredProducts = product.filter((product) => {
    const matchesSearch = product.brand
      .toLowerCase()
      .includes(activeSearch.toLowerCase()) ||
      product.name.toLowerCase().includes(activeSearch.toLowerCase());

    const matchesBrand =
      selectedBrand === "All Brands" || product.brand === selectedBrand;

    const matchesCategory =
      selectedCategory === "All" || product.category === selectedCategory;

    return matchesSearch && matchesBrand && matchesCategory;
  });

  // STEP 2: Sort products based on sortBy state
  if (sortBy === "priceLowToHigh") {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sortBy === "priceHighToLow") {
    filteredProducts.sort((a, b) => b.price - a.price);
  } else if (sortBy === "ratingHighToLow") {
    filteredProducts.sort((a, b) => b.rating - a.rating);
  }

  // STEP 3: Use filteredProducts for rendering

  return (
    <>
      <div className="app">
        <LeafParticles />
        {/* Navigation */}
        <nav className="navbar">
          <div className="nav-container">
            <a href="/" className="logo">
              <span className="logo-icon">🌾</span>
              AgriStore
            </a>

            <ul className="nav-links">
              <li>
                <a href="#" className="nav-link" onClick={() => setSelectedCategory("Seeds")}>
                  Seeds
                </a>
              </li>
              <li>
                <a href="#" className="nav-link" onClick={() => setSelectedCategory("Fertilizers")}>
                  Fertilizers
                </a>
              </li>
              <li>
                <a href="#" className="nav-link" onClick={() => setSelectedCategory("Equipments")}>
                  Equipments
                </a>
              </li>
              <li>
                <a href="#" className="nav-link" onClick={() => setShowModal("wishlist")}>
                  Wishlist ({wishlistItems.length})
                </a>
              </li>
              <li>
                <a href="#" className="nav-link">
                  About Us
                </a>
              </li>
            </ul>

            <div className="nav-actions">
              {currentUser ? (
                <div className="user-profile-preview" onClick={() => setShowModal("profile")}>
                  👤 {currentUser.name}
                </div>
              ) : (
                <button className="nav-btn" onClick={() => setShowModal("login")}>Login</button>
              )}
              <button className="nav-btn primary" onClick={() => authorizedAction(() => setShowModal("cart"))}>
                🛒 Cart ({cartCount})
              </button>
            </div>

            {/* Hamburger Icon */}
            <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>

          {/* Mobile Menu */}
          <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>
            <a href="#" onClick={() => { setSelectedCategory("Seeds"); setMenuOpen(false); }}>Seeds</a>
            <a href="#" onClick={() => { setSelectedCategory("Fertilizers"); setMenuOpen(false); }}>Fertilizers</a>
            <a href="#" onClick={() => { setSelectedCategory("Equipments"); setMenuOpen(false); }}>Equipments</a>
            <a href="#" onClick={() => { setShowModal("wishlist"); setMenuOpen(false); }}>Wishlist</a>
            <a href="#">About Us</a>
            {currentUser ? (
              <a href="#" onClick={() => { setShowModal("profile"); setMenuOpen(false); }}>My Profile</a>
            ) : (
              <a href="#" onClick={() => { setShowModal("login"); setMenuOpen(false); }}>Login</a>
            )}
          </div>
        </nav>

        {/* Hero Section */}
        <section className="hero">
          <div className="hero-content">
            <p className="hero-tag">Fresh Arrivals 2025</p>

            <h1 className="hero-title">
              Grow Smarter,
              <br />
              <span className="hero-highlight">Farm Better.</span>
            </h1>

            <p className="hero-description">
              Explore premium quality seeds, organic fertilizers, and modern
              farming tools designed to boost your productivity and crop yield.
            </p>

            <div className="hero-cta">
              <button className="btn-primary" onClick={() => {
                document.getElementById("products").scrollIntoView({ behavior: "smooth" });
                setSelectedCategory("All");
              }}>Explore Products</button>
              <button className="btn-secondary">Learn More</button>
            </div>
          </div>

          <div className="hero-stats">
            <div className="stat">
              <span className="stat-number">1L+</span>
              <span className="stat-label">Happy Farmers</span>
            </div>
            <div className="stat">
              <span className="stat-number">500+</span>
              <span className="stat-label">Agri Products</span>
            </div>
            <div className="stat">
              <span className="stat-number">24/7</span>
              <span className="stat-label">Support</span>
            </div>
          </div>
        </section>

        {/* Products Section */}
        <section className="products-section" id="products">
          <div className="section-header">
            <h2 className="section-title">Best Sellers</h2>
            <p className="section-subtitle">
              Most trusted agriculture products loved by farmers
            </p>
          </div>

          <div className="filters-container">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
              className="search-input"
            />
            <button className="search-btn-action" onClick={handleSearchAction}>Search</button>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="filter-select"
            >
              <option value="All Brands">All Brands</option>
              {allBrands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="filter-select"
            >
              <option value="default">Sort By</option>
              <option value="priceLowToHigh">Price: Low to High</option>
              <option value="priceHighToLow">Price: High to Low</option>
              <option value="ratingHighToLow">Rating: High to Low</option>
            </select>
          </div>

          <div className="product-grid">
            {filteredProducts.map((data) => (
              <ProductCard
                key={data.id}
                id={data.id}
                name={data.name}
                price={data.price}
                image={data.image}
                originalPrice={data.originalPrice}
                discount={data.discount}
                rating={data.rating}
                isBestSeller={data.isBestSeller}
                onAddToCart={() => handleAddToCart(data)}
                onToggleWishlist={handleToggleWishlist}
                isWishlisted={wishlistItems.includes(data.id)}
              />
            ))}
          </div>
        </section>




        {/* Modals */}
        {showModal === "cart" && (
          <Modal title="Your Cart" onClose={() => setShowModal(null)}>
            {cartItems.length === 0 ? (
              <p className="empty-msg">Your cart is empty.</p>
            ) : (
              <>
                {cartItems.map((item) => (
                  <div key={item.id} className="cart-item">
                    <img src={item.image} alt={item.name} className="item-img" />
                    <div className="item-details">
                      <span className="item-name">{item.name}</span>
                      <span className="item-price">₹{item.price} x {item.quantity}</span>
                    </div>
                    <button className="remove-btn" onClick={() => handleRemoveFromCart(item.id)}>Remove</button>
                  </div>
                ))}
                <div style={{ marginTop: '20px', textAlign: 'right', borderTop: '1px solid #333', paddingTop: '10px' }}>
                  <h3>Total: ₹{cartTotal}</h3>
                  <button className="btn-primary">Checkout</button>
                </div>
              </>
            )}
          </Modal>
        )}

        {showModal === "wishlist" && (
          <Modal title="Your Wishlist" onClose={() => setShowModal(null)}>
            {wishlistItems.length === 0 ? (
              <p className="empty-msg">Your wishlist is empty.</p>
            ) : (
              wishlistItems.map((id) => {
                const item = product.find(p => p.id === id);
                if (!item) return null;
                return (
                  <div key={item.id} className="wishlist-item">
                    <img src={item.image} alt={item.name} className="item-img" />
                    <div className="item-details">
                      <span className="item-name">{item.name}</span>
                      <span className="item-price">₹{item.price}</span>
                    </div>
                    <button className="remove-btn" onClick={() => handleToggleWishlist(item.id)}>Remove</button>
                    <button className="btn-primary" style={{ marginLeft: '10px', fontSize: '0.8rem', padding: '8px 12px' }} onClick={() => handleAddToCart(item)}>Add to Cart</button>
                  </div>
                );
              })
            )}
          </Modal>
        )}

        {showModal === "login" && (
          <Modal title="" onClose={() => setShowModal(null)}>
            <AuthForms
              onClose={() => setShowModal(null)}
              users={users}
              onLogin={handleLogin}
              onRegister={handleRegister}
            />
          </Modal>
        )}

        {showModal === "login-required" && (
          <Modal title="Login Required" onClose={() => setShowModal(null)}>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <p style={{ marginBottom: "20px", fontSize: "1.1rem" }}>
                If you want to add this item into your cart or wishlist, you need to login.
              </p>
              <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
                <button
                  className="btn-primary"
                  onClick={() => { setShowModal("login"); }}
                >
                  Click here to Login
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => setShowModal(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </Modal>
        )}

        {showModal === "profile" && currentUser && (
          <Modal title="My Profile" onClose={() => setShowModal(null)}>
            <div className="profile-details">
              <div className="profile-row">
                <span className="label">User Name:</span>
                <span className="value">{currentUser.name}</span>
              </div>
              <div className="profile-row">
                <span className="label">Email:</span>
                <span className="value">{currentUser.email}</span>
              </div>
              <div className="profile-row">
                <span className="label">Last Login:</span>
                <span className="value">{currentUser.lastLogin}</span>
              </div>

              <button
                className="btn-primary"
                style={{ width: "100%", marginTop: "20px", background: "#ff6b6b" }}
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </Modal>
        )}

        {showModal === "logout-confirm" && (
          <Modal title="Confirm Logout" onClose={() => setShowModal(null)}>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <p style={{ marginBottom: "20px", fontSize: "1.2rem" }}>Are you sure you want to logout from this account?</p>
              <div style={{ display: "flex", gap: "15px", justifyContent: "center" }}>
                <button
                  className="btn-primary"
                  style={{ background: "#ff6b6b" }}
                  onClick={confirmLogout}
                >
                  Yes, Logout
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => setShowModal(null)}
                >
                  No, Stay
                </button>
              </div>
            </div>
          </Modal>
        )}

        {/* Footer */}
        <footer className="footer">
          <p>&copy; 2025 AgriStore. Empowering Farmers Every Day.</p>
        </footer>
      </div >
    </>
  );
}
