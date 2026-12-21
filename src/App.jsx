import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HeroAndScrollStage from './components/HeroAndScrollStage';
import FreshIngredients from './components/FreshIngredients';
import WhyChooseUs from './components/WhyChooseUs';
import ProductShowcase from './components/ProductShowcase';
import OurStory from './components/OurStory';
import FinalCTA from './components/FinalCTA';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import ProductModal from './components/ProductModal';

export default function App() {
  const [bagItems, setBagItems] = useState([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  const bagCount = bagItems.reduce((sum, item) => sum + item.qty, 0);

  const handleAddToBag = (product) => {
    setBagItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
    setBagOpen(true);
  };

  const handleUpdateQty = (id, delta) => {
    setBagItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemove = (id) => {
    setBagItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClear = () => setBagItems([]);

  const scrollToShowcase = () => {
    document.querySelector('#showcase')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <div className="film-grain" aria-hidden="true" />
      <Navbar bagCount={bagCount} onOpenBag={() => setBagOpen(true)} />

      <main>
        <HeroAndScrollStage
          onExploreClick={scrollToShowcase}
          reducedMotion={reducedMotion}
        />

        <div className="editorial-flow">
          <FreshIngredients
            ingredientsImage="/images/ingredients-macro.jpg"
            reducedMotion={reducedMotion}
          />
          <WhyChooseUs reducedMotion={reducedMotion} />
          <ProductShowcase
            onAddToBag={handleAddToBag}
            onSelectProduct={setSelectedProduct}
            reducedMotion={reducedMotion}
          />
          <OurStory
            orchardImage="/images/story-orchard.jpg"
            pressImage="/images/story-press.jpg"
            reducedMotion={reducedMotion}
          />
          <FinalCTA
            onExploreJuice={scrollToShowcase}
            reducedMotion={reducedMotion}
          />
          <Footer />
        </div>
      </main>

      <CartDrawer
        isOpen={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onClear={handleClear}
      />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
      />
    </>
  );
}
