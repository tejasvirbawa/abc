import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Plus, Edit2, Trash2, Upload, Save, X, ToggleRight, ToggleLeft, Percent, Loader2 } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { uploadProductImage, safeImageSrc } from '../lib/storage';
import { Product, Store } from '../types';

const CATEGORIES = ['Food', 'Grocery', 'Pharmacy', 'Fast Food', 'Beverages', 'Electronics', 'Fashion', 'Pet Care', 'Other'];

export function AdminProductsView({ onBack, storeId }: { onBack: () => void; storeId: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [store, setStore] = useState<Store | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const fileRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    marketPrice: 0,
    price: 0,
    image: '',
    isVeg: true,
    stock: true,
    discount: 0,
    category: 'Food',
  });

  useEffect(() => { loadData(); }, [storeId]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load store by doc id first, then fallback to field match
      const storeRef = doc(db, 'stores', storeId);
      const storeSnap = await getDocs(query(collection(db, 'stores'), where('__name__', '==', storeId)));
      if (!storeSnap.empty) {
        setStore({ id: storeSnap.docs[0].id, ...storeSnap.docs[0].data() } as Store);
      } else {
        const fallback = await getDocs(query(collection(db, 'stores'), where('id', '==', storeId)));
        if (!fallback.empty) setStore({ id: fallback.docs[0].id, ...fallback.docs[0].data() } as Store);
      }

      const prodSnap = await getDocs(query(collection(db, 'products'), where('storeId', '==', storeId)));
      setProducts(prodSnap.docs.map(d => ({ id: d.id, ...d.data() } as Product)));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', marketPrice: 0, price: 0, image: '', isVeg: true, stock: true, discount: 0, category: 'Food' });
    setEditingProduct(null);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      marketPrice: product.marketPrice,
      price: product.price,
      image: product.image || '',
      isVeg: product.isVeg,
      stock: product.stock !== false,
      discount: product.discount || 0,
      category: product.category || 'Food',
    });
    setShowForm(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadProductImage(file, storeId);
      setFormData(prev => ({ ...prev, image: url }));
    } catch (err) {
      alert('Image upload failed. Check Firebase Storage rules.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.price) {
      alert('Name and price are required');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...formData, storeId, updatedAt: serverTimestamp() };
      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), payload);
        setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...p, ...formData } : p));
      } else {
        const ref = await addDoc(collection(db, 'products'), { ...payload, createdAt: serverTimestamp() });
        setProducts(prev => [...prev, { id: ref.id, ...formData } as Product]);
      }
      resetForm();
      setShowForm(false);
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (!confirm(`Delete "${product.name}"?`)) return;
    try {
      await deleteDoc(doc(db, 'products', product.id));
      setProducts(prev => prev.filter(p => p.id !== product.id));
    } catch (error) {
      alert('Failed to delete product');
    }
  };

  const handleToggleStock = async (product: Product) => {
    try {
      await updateDoc(doc(db, 'products', product.id), { stock: !product.stock });
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, stock: !p.stock } : p));
    } catch (error) {
      alert('Failed to update stock');
    }
  };

  const f = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const val = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  return (
    <div className="h-full bg-bg-dark text-cream flex flex-col relative">
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />

      <header className="px-5 pt-6 pb-4 bg-surface border-b border-white/5 z-10 flex items-center gap-3 shrink-0">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full active:scale-95 bg-surface-light">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold tracking-tight">{store?.name || 'Products'}</h1>
          <p className="text-[12px] text-text-muted">{products.length} products</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="bg-primary text-white px-4 py-2 rounded-[14px] font-bold text-[14px] flex items-center gap-2 active:scale-95 transition-transform"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </header>

      {/* Product Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            className="absolute inset-0 z-50 bg-bg-dark flex flex-col"
          >
            <header className="px-5 pt-6 pb-4 bg-surface border-b border-white/5 flex items-center gap-3 shrink-0">
              <button onClick={() => { setShowForm(false); resetForm(); }} className="p-2 -ml-2 rounded-full bg-surface-light active:scale-95">
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-bold flex-1">{editingProduct ? 'Edit Product' : 'New Product'}</h2>
              <button
                onClick={handleSave}
                disabled={saving}
                className="bg-primary text-white px-4 py-2 rounded-[14px] font-bold text-[14px] flex items-center gap-2 active:scale-95 disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 pt-5 pb-10 space-y-4">
              {/* Image */}
              <div
                onClick={() => fileRef.current?.click()}
                className="relative w-full h-40 bg-surface-light rounded-[20px] border border-dashed border-white/20 flex items-center justify-center cursor-pointer overflow-hidden active:scale-[0.98] transition-transform"
              >
                {formData.image ? (
                  <img src={formData.image} alt="Product" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-text-muted">
                    {uploading ? <Loader2 className="w-8 h-8 animate-spin text-primary" /> : <><Upload className="w-8 h-8" /><span className="text-sm">Tap to upload image</span></>}
                  </div>
                )}
                {formData.image && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <Upload className="w-8 h-8 text-white" />
                  </div>
                )}
              </div>

              <input value={formData.name} onChange={f('name')} placeholder="Product Name *" className="w-full bg-surface border border-white/10 rounded-[14px] px-4 py-3 text-[14px] text-cream placeholder-text-muted focus:border-primary/50 outline-none" />
              <textarea value={formData.description} onChange={f('description')} placeholder="Description" rows={3} className="w-full bg-surface border border-white/10 rounded-[14px] px-4 py-3 text-[14px] text-cream placeholder-text-muted focus:border-primary/50 outline-none resize-none" />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] text-text-muted mb-1 block">Market Price (₹)</label>
                  <input type="number" value={formData.marketPrice} onChange={f('marketPrice')} className="w-full bg-surface border border-white/10 rounded-[14px] px-4 py-3 text-[14px] text-cream focus:border-primary/50 outline-none" />
                </div>
                <div>
                  <label className="text-[12px] text-text-muted mb-1 block">Selling Price (₹) *</label>
                  <input type="number" value={formData.price} onChange={f('price')} className="w-full bg-surface border border-white/10 rounded-[14px] px-4 py-3 text-[14px] text-cream focus:border-primary/50 outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] text-text-muted mb-1 block">Category</label>
                  <select value={formData.category} onChange={f('category')} className="w-full bg-surface border border-white/10 rounded-[14px] px-4 py-3 text-[14px] text-cream focus:border-primary/50 outline-none">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[12px] text-text-muted mb-1 block">Discount (%)</label>
                  <input type="number" value={formData.discount} onChange={f('discount')} min={0} max={100} className="w-full bg-surface border border-white/10 rounded-[14px] px-4 py-3 text-[14px] text-cream focus:border-primary/50 outline-none" />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setFormData(p => ({ ...p, isVeg: true }))}
                  className={`flex-1 py-3 rounded-[14px] border font-bold text-[14px] transition-all ${formData.isVeg ? 'bg-green-500/20 border-green-500/40 text-green-400' : 'bg-surface border-white/10 text-text-muted'}`}
                >
                  🥦 Veg
                </button>
                <button
                  onClick={() => setFormData(p => ({ ...p, isVeg: false }))}
                  className={`flex-1 py-3 rounded-[14px] border font-bold text-[14px] transition-all ${!formData.isVeg ? 'bg-red-500/20 border-red-500/40 text-red-400' : 'bg-surface border-white/10 text-text-muted'}`}
                >
                  🍗 Non-Veg
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-surface rounded-[14px] border border-white/5">
                <div>
                  <p className="font-bold text-[14px]">In Stock</p>
                  <p className="text-[12px] text-text-muted">Visible to customers</p>
                </div>
                <button onClick={() => setFormData(p => ({ ...p, stock: !p.stock }))}>
                  {formData.stock
                    ? <ToggleRight className="w-8 h-8 text-green-400" />
                    : <ToggleLeft className="w-8 h-8 text-text-muted" />}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Products List */}
      <div className="flex-1 overflow-y-auto px-5 pt-5 pb-32 hide-scrollbar">
        {loading ? (
          <div className="flex justify-center pt-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : products.length === 0 ? (
          <div className="text-center pt-20 text-text-muted">
            <p className="text-lg font-semibold">No products yet</p>
            <p className="text-sm mt-1">Tap + to add your first product</p>
          </div>
        ) : (
          <div className="space-y-3">
            {products.map(product => (
              <motion.div
                key={product.id}
                layout
                className="bg-surface rounded-[20px] border border-white/5 p-4 flex items-center gap-3"
              >
                <img
                  src={imgErrors[product.id] ? '/images/default-product.png' : safeImageSrc(product.image)}
                  alt={product.name}
                  className="w-16 h-16 rounded-[12px] object-cover shrink-0"
                  onError={() => setImgErrors(p => ({ ...p, [product.id]: true }))}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h4 className="font-bold text-[15px] truncate">{product.name}</h4>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${product.isVeg ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {product.isVeg ? 'VEG' : 'NON'}
                    </span>
                  </div>
                  <p className="text-primary font-bold text-[14px]">₹{product.price} <span className="text-text-muted line-through text-[12px]">₹{product.marketPrice}</span></p>
                  {product.category && <p className="text-[12px] text-text-muted">{product.category}</p>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button onClick={() => handleToggleStock(product)}>
                    {product.stock !== false
                      ? <ToggleRight className="w-6 h-6 text-green-400" />
                      : <ToggleLeft className="w-6 h-6 text-text-muted" />}
                  </button>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(product)} className="w-8 h-8 bg-surface-light rounded-full flex items-center justify-center active:scale-90 transition-transform">
                      <Edit2 className="w-3.5 h-3.5 text-primary" />
                    </button>
                    <button onClick={() => handleDelete(product)} className="w-8 h-8 bg-surface-light rounded-full flex items-center justify-center active:scale-90 transition-transform">
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
