import React from 'react';
import Navbar     from '../components/Navbar';
import Footer     from '../components/Footer';
import CartDrawer from '../components/CartDrawer';

const MainLayout = ({ children }) => (
  <div className="min-h-screen flex flex-col bg-jod-dark">
    <Navbar />
    <CartDrawer />
    <main className="flex-1 pt-20">
      {children}
    </main>
    <Footer />
  </div>
);

export default MainLayout;
