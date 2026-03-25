import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  Accessibility,
  Check,
  ChevronRight,
  Edit2,
  Eye,
  Facebook,
  Footprints,
  Glasses,
  Instagram,
  LogIn,
  LogOut,
  Navigation,
  Package,
  Plus,
  Search,
  Shield,
  ShoppingCart,
  Star,
  Trash2,
  Twitter,
  User,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { Product } from "./backend.d";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import {
  useAddProduct,
  useAddToCart,
  useCart,
  useClearCart,
  useDeleteProduct,
  useIsAdmin,
  useOrders,
  usePlaceOrder,
  useProducts,
  useRemoveFromCart,
  useUpdateProduct,
} from "./hooks/useQueries";

// ─────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────
function formatPrice(cents: bigint): string {
  return `₹${(Number(cents) / 100).toFixed(2)}`;
}

function StarRating({ rating = 4 }: { rating?: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${
            i <= rating
              ? "fill-accent text-accent"
              : "fill-muted text-muted-foreground"
          }`}
        />
      ))}
    </div>
  );
}

type Category = "all" | "Smart Sticks" | "Adaptive Shoes" | "Smart Glasses";

const CATEGORY_VISUALS: Record<
  string,
  { gradient: string; icon: React.ReactNode; emoji: string }
> = {
  "Smart Sticks": {
    gradient: "from-blue-600 to-blue-900",
    icon: <Accessibility className="w-16 h-16 text-white/80" />,
    emoji: "🦯",
  },
  "Adaptive Shoes": {
    gradient: "from-emerald-600 to-emerald-900",
    icon: <Footprints className="w-16 h-16 text-white/80" />,
    emoji: "👟",
  },
  "Smart Glasses": {
    gradient: "from-purple-600 to-purple-900",
    icon: <Glasses className="w-16 h-16 text-white/80" />,
    emoji: "🕶️",
  },
};

const DEMO_PRODUCTS: Product[] = [
  {
    id: 1n,
    name: "UltraSense Pro Cane",
    category: "Smart Sticks",
    description:
      "The UltraSense Pro is our flagship smart cane featuring ultrasonic obstacle detection up to 3 meters, instant vibration & audio feedback, and a foldable carbon-fiber frame. Trusted by over 50,000 users worldwide.",
    priceUSD: 49900n,
    features: [
      "Ultrasonic obstacle detection (3m range)",
      "Vibration + audio alerts",
      "Foldable carbon-fiber design",
      "12-hour battery life",
    ],
    inStock: true,
  },
  {
    id: 2n,
    name: "NavigatePlus Smart Cane",
    category: "Smart Sticks",
    description:
      "Built for city navigation, the NavigatePlus pairs with your smartphone via Bluetooth to deliver real-time GPS turn-by-turn instructions directly through the cane's haptic handle.",
    priceUSD: 39900n,
    features: [
      "Bluetooth GPS navigation",
      "Haptic turn-by-turn instructions",
      "Smartphone companion app",
      "Water-resistant IPX5",
    ],
    inStock: true,
  },
  {
    id: 3n,
    name: "StepSense Adaptive Shoes",
    category: "Adaptive Shoes",
    description:
      "StepSense shoes feature embedded pressure sensors in the sole that detect hazards like steps, curbs, and uneven terrain, alerting the wearer through gentle vibrations.",
    priceUSD: 44900n,
    features: [
      "Pressure-sensor hazard detection",
      "Vibration feedback in sole",
      "Orthopedic memory-foam insole",
      "Sizes 6–14 available",
    ],
    inStock: true,
  },
  {
    id: 4n,
    name: "TerrainGuide Boots",
    category: "Adaptive Shoes",
    description:
      "Designed for outdoor and trail use, TerrainGuide boots combine durable waterproof construction with smart haptic alerts for navigating rough terrain safely.",
    priceUSD: 34900n,
    features: [
      "Waterproof GORE-TEX lining",
      "Smart terrain haptic alerts",
      "Non-slip vibram outsole",
      "USB-C rechargeable sensors",
    ],
    inStock: false,
  },
  {
    id: 5n,
    name: "VisionAid Smart Glasses",
    category: "Smart Glasses",
    description:
      "VisionAid leverages on-device AI to narrate the surrounding environment in real time — reading signs, identifying faces, and describing scenes through a discreet earpiece.",
    priceUSD: 49900n,
    features: [
      "AI scene narration in real time",
      "Sign & face recognition",
      "Lightweight titanium frame",
      "8-hour battery with case charging",
    ],
    inStock: true,
  },
  {
    id: 6n,
    name: "ClearPath AR Glasses",
    category: "Smart Glasses",
    description:
      "ClearPath AR Glasses use augmented-reality overlays paired with voice guidance to help low-vision users navigate indoors and outdoors with confidence.",
    priceUSD: 49900n,
    features: [
      "AR obstacle overlay system",
      "Indoor & outdoor navigation",
      "Voice-command controls",
      "Compatible with prescription lenses",
    ],
    inStock: true,
  },
];

// ─────────────────────────────────────────────────────────
// Product Image Placeholder
// ─────────────────────────────────────────────────────────
function ProductImagePlaceholder({
  category,
  large = false,
}: { category: string; large?: boolean }) {
  const visuals =
    CATEGORY_VISUALS[category] || CATEGORY_VISUALS["Smart Sticks"];
  return (
    <div
      className={`bg-gradient-to-br ${visuals.gradient} flex items-center justify-center ${
        large ? "h-48" : "h-40"
      } w-full rounded-t-lg`}
    >
      {visuals.icon}
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// Product Card
// ─────────────────────────────────────────────────────────
function ProductCard({
  product,
  index,
  onDetails,
  onAddToCart,
  isAddingToCart,
}: {
  product: Product;
  index: number;
  onDetails: (p: Product) => void;
  onAddToCart: (p: Product) => void;
  isAddingToCart: boolean;
}) {
  const starRating = 3 + (Number(product.id) % 3);
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="bg-card rounded-xl shadow-sm border border-border overflow-hidden flex flex-col"
      data-ocid={`products.item.${index + 1}`}
    >
      <div className="relative">
        <ProductImagePlaceholder category={product.category} />
        {!product.inStock && (
          <span className="absolute top-3 right-3 bg-destructive text-destructive-foreground text-xs font-bold px-2 py-1 rounded-full">
            Out of Stock
          </span>
        )}
        <span className="absolute top-3 left-3 bg-primary/90 text-primary-foreground text-xs font-semibold px-2 py-1 rounded-full">
          {product.category}
        </span>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-[17px] text-foreground mb-1 leading-snug">
          {product.name}
        </h3>
        <StarRating rating={starRating} />
        <ul className="mt-3 space-y-1.5 flex-1">
          {product.features.slice(0, 4).map((feat) => (
            <li
              key={feat}
              className="flex items-start gap-2 text-sm text-muted-foreground"
            >
              <Check className="w-3.5 h-3.5 text-accent mt-0.5 shrink-0" />
              {feat}
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <p className="text-2xl font-bold text-foreground">
            {formatPrice(product.priceUSD)}
          </p>
          <p className="text-xs text-muted-foreground">
            Free shipping on orders over ₹200
          </p>
        </div>
        <div className="mt-4 flex gap-2">
          <Button
            className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-sm"
            disabled={!product.inStock || isAddingToCart}
            onClick={() => onAddToCart(product)}
            aria-label={`Add ${product.name} to cart`}
            data-ocid={`products.primary_button.${index + 1}`}
          >
            <ShoppingCart className="w-4 h-4 mr-1.5" />
            Add to Cart
          </Button>
          <Button
            variant="outline"
            className="flex-1 border-primary/30 text-primary hover:bg-primary/5 text-sm font-semibold"
            onClick={() => onDetails(product)}
            aria-label={`View details for ${product.name}`}
            data-ocid={`products.secondary_button.${index + 1}`}
          >
            <Eye className="w-4 h-4 mr-1.5" />
            Details
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────
// Product Detail Modal
// ─────────────────────────────────────────────────────────
function ProductModal({
  product,
  open,
  onClose,
  onAddToCart,
  isAddingToCart,
}: {
  product: Product | null;
  open: boolean;
  onClose: () => void;
  onAddToCart: (p: Product) => void;
  isAddingToCart: boolean;
}) {
  if (!product) return null;
  const starRating = 3 + (Number(product.id) % 3);
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-2xl p-0 overflow-hidden"
        data-ocid="product.modal"
      >
        <ProductImagePlaceholder category={product.category} large />
        <div className="p-6">
          <DialogHeader>
            <div className="flex items-start justify-between gap-3">
              <DialogTitle className="text-2xl font-bold text-foreground leading-tight">
                {product.name}
              </DialogTitle>
              <Badge className="bg-primary text-primary-foreground shrink-0">
                {product.category}
              </Badge>
            </div>
          </DialogHeader>
          <div className="mt-1">
            <StarRating rating={starRating} />
          </div>
          <p className="mt-3 text-muted-foreground leading-relaxed">
            {product.description}
          </p>
          <div className="mt-4">
            <h4 className="font-bold text-sm uppercase tracking-wide text-foreground/60 mb-2">
              Features
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {product.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2 text-sm text-foreground"
                >
                  <Check className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                  {feat}
                </li>
              ))}
            </ul>
          </div>
          {/* Demo section */}
          <div className="mt-5 bg-secondary rounded-xl p-4">
            <h4 className="font-bold text-sm uppercase tracking-wide text-foreground/60 mb-2 flex items-center gap-2">
              <Zap className="w-4 h-4 text-accent" /> Product Demo
            </h4>
            <p className="text-sm text-muted-foreground">
              {product.category === "Smart Sticks" &&
                "The smart cane emits ultrasonic pulses 40 times per second. When an obstacle is detected, the handle vibrates with a pattern that indicates distance — gentle buzz for 2–3m, rapid pulse for under 1m. Pair with the BlindAssist mobile app for GPS-assisted navigation and route planning."}
              {product.category === "Adaptive Shoes" &&
                "Pressure-sensitive insoles continuously map the terrain 100× per second. When a step edge, curb, or uneven surface is detected, three distinct vibration zones in the sole alert the wearer before contact. Sensors recharge via wireless pad overnight."}
              {product.category === "Smart Glasses" &&
                "Onboard AI processes camera frames at 30 fps, converting visual scenes to concise audio descriptions delivered through bone-conduction earpieces. Double-tap the frame to hear a scene summary; triple-tap to read text in front of you. Works without internet in offline mode."}
            </p>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-foreground">
                {formatPrice(product.priceUSD)}
              </p>
              {!product.inStock && (
                <p className="text-destructive text-sm font-medium">
                  Currently out of stock
                </p>
              )}
            </div>
            <Button
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-6"
              disabled={!product.inStock || isAddingToCart}
              onClick={() => onAddToCart(product)}
              aria-label={`Add ${product.name} to cart`}
              data-ocid="product.primary_button"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Add to Cart
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────
// Cart Drawer
// ─────────────────────────────────────────────────────────
function CartDrawer({
  open,
  onOpenChange,
  products,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  products: Product[];
}) {
  const { data: cart = [] } = useCart();
  const removeFromCart = useRemoveFromCart();
  const clearCart = useClearCart();
  const placeOrder = usePlaceOrder();

  const cartWithProducts = cart.map((item) => ({
    ...item,
    product: products.find((p) => p.id === item.productId),
  }));

  const total = cartWithProducts.reduce((sum, item) => {
    const price = item.product ? Number(item.product.priceUSD) : 0;
    return sum + price * Number(item.quantity);
  }, 0);

  const handleRemove = async (productId: bigint) => {
    try {
      await removeFromCart.mutateAsync(productId);
    } catch {
      toast.error("Failed to remove item");
    }
  };

  const handleClear = async () => {
    try {
      await clearCart.mutateAsync();
      toast.success("Cart cleared");
    } catch {
      toast.error("Failed to clear cart");
    }
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    try {
      await placeOrder.mutateAsync();
      toast.success("Order placed successfully! 🎉");
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.message || "Failed to place order");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:w-[420px] p-0 flex flex-col"
        data-ocid="cart.sheet"
      >
        <SheetHeader className="px-6 py-5 border-b border-border">
          <SheetTitle className="text-xl font-bold flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-accent" />
            Your Cart
            {cart.length > 0 && (
              <Badge className="bg-accent text-accent-foreground ml-1">
                {cart.length}
              </Badge>
            )}
          </SheetTitle>
        </SheetHeader>

        <ScrollArea className="flex-1 px-6">
          {cartWithProducts.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-16 text-center"
              data-ocid="cart.empty_state"
            >
              <ShoppingCart className="w-12 h-12 text-muted-foreground/40 mb-3" />
              <p className="font-semibold text-foreground">
                Your cart is empty
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Add products to get started
              </p>
            </div>
          ) : (
            <div className="py-4 space-y-3">
              {cartWithProducts.map((item, i) => (
                <div
                  key={item.productId.toString()}
                  className="flex items-center gap-3 p-3 rounded-lg bg-secondary"
                  data-ocid={`cart.item.${i + 1}`}
                >
                  <div
                    className={`w-12 h-12 rounded-lg bg-gradient-to-br ${
                      CATEGORY_VISUALS[item.product?.category || ""]
                        ?.gradient || "from-blue-500 to-blue-800"
                    } flex items-center justify-center shrink-0`}
                  >
                    <span className="text-xl">
                      {CATEGORY_VISUALS[item.product?.category || ""]?.emoji}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">
                      {item.product?.name || "Product"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Qty: {item.quantity.toString()}
                    </p>
                    <p className="text-sm font-bold text-accent">
                      {item.product
                        ? formatPrice(item.product.priceUSD * item.quantity)
                        : "—"}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:bg-destructive/10 shrink-0"
                    onClick={() => handleRemove(item.productId)}
                    aria-label={`Remove ${item.product?.name} from cart`}
                    data-ocid={`cart.delete_button.${i + 1}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {cartWithProducts.length > 0 && (
          <div className="border-t border-border px-6 py-5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-foreground">Total</span>
              <span className="text-2xl font-bold text-foreground">
                ₹${(total / 100).toFixed(2)}
              </span>
            </div>
            <Button
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-bold h-12"
              onClick={handlePlaceOrder}
              disabled={placeOrder.isPending}
              aria-label="Place order"
              data-ocid="cart.submit_button"
            >
              {placeOrder.isPending ? "Placing Order..." : "Place Order"}
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={handleClear}
              disabled={clearCart.isPending}
              data-ocid="cart.delete_button"
            >
              Clear Cart
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

// ─────────────────────────────────────────────────────────
// Admin Panel
// ─────────────────────────────────────────────────────────
function AdminPanel({ products }: { products: Product[] }) {
  const addProduct = useAddProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: "Smart Sticks",
    description: "",
    priceUSD: "",
    features: "",
    inStock: true,
  });

  const resetForm = () => {
    setForm({
      name: "",
      category: "Smart Sticks",
      description: "",
      priceUSD: "",
      features: "",
      inStock: true,
    });
    setEditingProduct(null);
    setShowAddForm(false);
  };

  const handleSubmit = async () => {
    const priceInCents = BigInt(
      Math.round(Number.parseFloat(form.priceUSD) * 100),
    );
    if (priceInCents > 50000n) {
      toast.error("Price cannot exceed ₹500.00");
      return;
    }
    const featuresArr = form.features
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean);
    try {
      if (editingProduct) {
        await updateProduct.mutateAsync({
          productId: editingProduct.id,
          product: {
            ...editingProduct,
            name: form.name,
            category: form.category,
            description: form.description,
            priceUSD: priceInCents,
            features: featuresArr,
            inStock: form.inStock,
          },
        });
        toast.success("Product updated");
      } else {
        await addProduct.mutateAsync({
          name: form.name,
          category: form.category,
          description: form.description,
          priceUSD: priceInCents,
          features: featuresArr,
          inStock: form.inStock,
        });
        toast.success("Product added");
      }
      resetForm();
    } catch (e: any) {
      toast.error(e?.message || "Failed to save product");
    }
  };

  const startEdit = (p: Product) => {
    setEditingProduct(p);
    setForm({
      name: p.name,
      category: p.category,
      description: p.description,
      priceUSD: (Number(p.priceUSD) / 100).toFixed(2),
      features: p.features.join("\n"),
      inStock: p.inStock,
    });
    setShowAddForm(true);
  };

  const handleDelete = async (id: bigint, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await deleteProduct.mutateAsync(id);
      toast.success("Product deleted");
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete");
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 py-8" data-ocid="admin.panel">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Shield className="w-6 h-6 text-accent" />
          <h2 className="text-2xl font-bold text-foreground uppercase tracking-wide">
            Admin Panel
          </h2>
        </div>
        <Button
          className="bg-accent hover:bg-accent/90 text-accent-foreground"
          onClick={() => {
            setEditingProduct(null);
            resetForm();
            setShowAddForm(true);
          }}
          data-ocid="admin.open_modal_button"
        >
          <Plus className="w-4 h-4 mr-2" /> Add Product
        </Button>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 bg-card border border-border rounded-xl p-6"
            data-ocid="admin.modal"
          >
            <h3 className="font-bold text-lg mb-4">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-semibold">Product Name</Label>
                <Input
                  className="mt-1"
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. UltraSense Pro Cane"
                  data-ocid="admin.input"
                />
              </div>
              <div>
                <Label className="text-sm font-semibold">Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm((p) => ({ ...p, category: v }))}
                >
                  <SelectTrigger className="mt-1" data-ocid="admin.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Smart Sticks">Smart Sticks</SelectItem>
                    <SelectItem value="Adaptive Shoes">
                      Adaptive Shoes
                    </SelectItem>
                    <SelectItem value="Smart Glasses">Smart Glasses</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm font-semibold">Price (INR)</Label>
                <Input
                  className="mt-1"
                  type="number"
                  step="0.01"
                  value={form.priceUSD}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, priceUSD: e.target.value }))
                  }
                  placeholder="499.00"
                  data-ocid="admin.input"
                />
              </div>
              <div className="flex items-center gap-3 pt-5">
                <Switch
                  checked={form.inStock}
                  onCheckedChange={(v) =>
                    setForm((p) => ({ ...p, inStock: v }))
                  }
                  id="inStock"
                  data-ocid="admin.switch"
                />
                <Label htmlFor="inStock" className="font-semibold">
                  In Stock
                </Label>
              </div>
              <div className="sm:col-span-2">
                <Label className="text-sm font-semibold">Description</Label>
                <Textarea
                  className="mt-1"
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Product description..."
                  data-ocid="admin.textarea"
                />
              </div>
              <div className="sm:col-span-2">
                <Label className="text-sm font-semibold">
                  Features (one per line)
                </Label>
                <Textarea
                  className="mt-1"
                  rows={4}
                  value={form.features}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, features: e.target.value }))
                  }
                  placeholder="Feature 1&#10;Feature 2"
                  data-ocid="admin.textarea"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <Button
                className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold"
                onClick={handleSubmit}
                disabled={addProduct.isPending || updateProduct.isPending}
                data-ocid="admin.save_button"
              >
                {editingProduct ? "Save Changes" : "Add Product"}
              </Button>
              <Button
                variant="outline"
                onClick={resetForm}
                data-ocid="admin.cancel_button"
              >
                Cancel
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className="bg-card border border-border rounded-xl overflow-hidden"
        data-ocid="admin.table"
      >
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary">
              <TableHead className="font-bold">Product</TableHead>
              <TableHead className="font-bold">Category</TableHead>
              <TableHead className="font-bold">Price</TableHead>
              <TableHead className="font-bold">Stock</TableHead>
              <TableHead className="font-bold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((p, i) => (
              <TableRow key={p.id.toString()} data-ocid={`admin.row.${i + 1}`}>
                <TableCell className="font-semibold">{p.name}</TableCell>
                <TableCell>
                  <Badge variant="outline">{p.category}</Badge>
                </TableCell>
                <TableCell className="font-bold text-accent">
                  {formatPrice(p.priceUSD)}
                </TableCell>
                <TableCell>
                  {p.inStock ? (
                    <Badge className="bg-emerald-100 text-emerald-700">
                      In Stock
                    </Badge>
                  ) : (
                    <Badge className="bg-red-100 text-red-700">
                      Out of Stock
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => startEdit(p)}
                      aria-label={`Edit ${p.name}`}
                      data-ocid={`admin.edit_button.${i + 1}`}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() => handleDelete(p.id, p.name)}
                      aria-label={`Delete ${p.name}`}
                      data-ocid={`admin.delete_button.${i + 1}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────
// Orders Section
// ─────────────────────────────────────────────────────────
function OrdersSection({ products }: { products: Product[] }) {
  const { data: orders = [], isLoading } = useOrders();

  return (
    <section className="max-w-6xl mx-auto px-4 py-8" data-ocid="orders.section">
      <h2 className="text-2xl font-bold text-foreground uppercase tracking-wide mb-6">
        My Orders
      </h2>
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div
          className="text-center py-16 bg-card rounded-xl border border-border"
          data-ocid="orders.empty_state"
        >
          <Package className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
          <p className="font-semibold text-foreground">No orders yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Your order history will appear here
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, i) => {
            const date = new Date(Number(order.timestamp) / 1_000_000);
            return (
              <div
                key={order.orderId.toString()}
                className="bg-card border border-border rounded-xl p-5"
                data-ocid={`orders.item.${i + 1}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-bold text-foreground">
                      Order #{order.orderId.toString()}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {date.toLocaleDateString()}
                    </p>
                  </div>
                  <p className="text-xl font-bold text-accent">
                    {formatPrice(order.totalPriceUSD)}
                  </p>
                </div>
                <div className="space-y-1">
                  {order.cartItems.map((item) => {
                    const product = products.find(
                      (p) => p.id === item.productId,
                    );
                    return (
                      <p
                        key={item.productId.toString()}
                        className="text-sm text-muted-foreground"
                      >
                        {product?.name ||
                          `Product ${item.productId.toString()}`}{" "}
                        × {item.quantity.toString()}
                      </p>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

// ─────────────────────────────────────────────────────────
// Main App
// ─────────────────────────────────────────────────────────
type ActiveTab = "shop" | "orders" | "admin";

export default function App() {
  const { login, clear, identity, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const { data: rawProducts, isLoading: productsLoading } = useProducts();
  const { data: cart = [] } = useCart();
  const { data: isAdmin } = useIsAdmin();
  const addToCart = useAddToCart();

  const [activeCategory, setActiveCategory] = useState<Category>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("shop");
  const [addingId, setAddingId] = useState<bigint | null>(null);

  const isLoggedIn = !!identity;

  // Use demo products if backend returns empty
  const products: Product[] = useMemo(() => {
    if (!rawProducts || rawProducts.length === 0) return DEMO_PRODUCTS;
    return rawProducts;
  }, [rawProducts]);

  const filteredProducts = useMemo(() => {
    let result = products;
    if (activeCategory !== "all") {
      result = result.filter((p) => p.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }
    return result;
  }, [products, activeCategory, searchQuery]);

  const handleAddToCart = async (product: Product) => {
    if (!isLoggedIn) {
      toast.error("Please login to add to cart");
      return;
    }
    setAddingId(product.id);
    try {
      await addToCart.mutateAsync({ productId: product.id, quantity: 1n });
      toast.success(`${product.name} added to cart! 🛒`);
      setDetailProduct(null);
    } catch (e: any) {
      toast.error(e?.message || "Failed to add to cart");
    } finally {
      setAddingId(null);
    }
  };

  const categories: { id: Category; label: string }[] = [
    { id: "all", label: "All Products" },
    { id: "Smart Sticks", label: "Smart Sticks" },
    { id: "Adaptive Shoes", label: "Adaptive Shoes" },
    { id: "Smart Glasses", label: "Smart Glasses" },
  ];

  const cartCount = cart.length;

  return (
    <div className="min-h-screen bg-background">
      <Toaster richColors position="top-right" />

      {/* Utility Bar */}
      <div className="bg-primary text-primary-foreground text-xs py-2 text-center font-medium tracking-wide">
        BlindAssist Store | Assistive Tech for the Visually Impaired — Free
        Shipping on Orders Over ₹200
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-40 bg-white border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Logo */}
            <button
              type="button"
              className="flex items-center gap-2 cursor-pointer shrink-0"
              onClick={() => setActiveTab("shop")}
              aria-label="Go to home"
            >
              <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
                <Accessibility className="w-5 h-5 text-accent" />
              </div>
              <span className="font-black text-xl tracking-tight text-primary uppercase">
                BlindAssist
              </span>
            </button>

            {/* Nav Links */}
            <nav className="hidden lg:flex items-center gap-1">
              {[
                {
                  id: "all",
                  tab: "shop" as ActiveTab,
                  label: "Shop All",
                  cat: "all" as Category,
                },
                {
                  id: "sticks",
                  tab: "shop" as ActiveTab,
                  label: "Smart Sticks",
                  cat: "Smart Sticks" as Category,
                },
                {
                  id: "shoes",
                  tab: "shop" as ActiveTab,
                  label: "Adaptive Shoes",
                  cat: "Adaptive Shoes" as Category,
                },
                {
                  id: "glasses",
                  tab: "shop" as ActiveTab,
                  label: "Smart Glasses",
                  cat: "Smart Glasses" as Category,
                },
              ].map((link) => (
                <button
                  type="button"
                  key={link.id}
                  onClick={() => {
                    setActiveTab(link.tab);
                    setActiveCategory(link.cat);
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    activeTab === "shop" && activeCategory === link.cat
                      ? "bg-primary/10 text-primary"
                      : "text-foreground/70 hover:text-primary hover:bg-primary/5"
                  }`}
                  data-ocid={`nav.${link.id}.link`}
                >
                  {link.label}
                </button>
              ))}
              {isLoggedIn && (
                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    activeTab === "orders"
                      ? "bg-primary/10 text-primary"
                      : "text-foreground/70 hover:text-primary hover:bg-primary/5"
                  }`}
                  data-ocid="nav.orders.link"
                >
                  My Orders
                </button>
              )}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setActiveTab("admin")}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    activeTab === "admin"
                      ? "bg-accent/10 text-accent"
                      : "text-foreground/70 hover:text-accent hover:bg-accent/5"
                  }`}
                  data-ocid="nav.admin.link"
                >
                  Admin
                </button>
              )}
            </nav>

            {/* Right side */}
            <div className="flex items-center gap-2">
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  className="pl-9 w-48 h-9 text-sm rounded-full bg-secondary border-0"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setActiveTab("shop");
                  }}
                  aria-label="Search products"
                  data-ocid="nav.search_input"
                />
              </div>

              {/* Auth button */}
              {isLoggedIn ? (
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-1.5 bg-secondary px-3 py-1.5 rounded-full">
                    <User className="w-3.5 h-3.5 text-primary" />
                    <span className="text-xs text-muted-foreground font-medium truncate max-w-[80px]">
                      {identity.getPrincipal().toString().slice(0, 8)}...
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clear}
                    aria-label="Logout"
                    data-ocid="nav.logout_button"
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm gap-1.5"
                  onClick={login}
                  disabled={isLoggingIn || isInitializing}
                  aria-label="Login with Internet Identity"
                  data-ocid="nav.login_button"
                >
                  <LogIn className="w-4 h-4" />
                  {isLoggingIn ? "Logging in..." : "Login"}
                </Button>
              )}

              {/* Cart */}
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                onClick={() => setCartOpen(true)}
                aria-label={`Open cart (${cartCount} items)`}
                data-ocid="nav.cart_button"
              >
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main>
        {/* Cart Drawer */}
        <CartDrawer
          open={cartOpen}
          onOpenChange={setCartOpen}
          products={products}
        />

        {/* Product Detail Modal */}
        <ProductModal
          product={detailProduct}
          open={!!detailProduct}
          onClose={() => setDetailProduct(null)}
          onAddToCart={handleAddToCart}
          isAddingToCart={detailProduct ? addingId === detailProduct.id : false}
        />

        {activeTab === "orders" && <OrdersSection products={products} />}
        {activeTab === "admin" && isAdmin && <AdminPanel products={products} />}

        {activeTab === "shop" && (
          <>
            {/* Hero */}
            <section
              className="relative min-h-[520px] flex items-center overflow-hidden"
              aria-label="Hero section"
            >
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage:
                    "url('/assets/generated/hero-blind-assist.dim_1400x600.jpg')",
                }}
                aria-hidden="true"
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent"
                aria-hidden="true"
              />
              <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 py-16">
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.7 }}
                  className="max-w-xl"
                >
                  <p className="text-accent font-bold text-sm uppercase tracking-[0.2em] mb-3">
                    Assistive Technology
                  </p>
                  <h1 className="text-5xl sm:text-6xl font-black text-white uppercase leading-none tracking-tight mb-4">
                    Empowering
                    <br />
                    <span className="text-accent">Independence</span>
                  </h1>
                  <p className="text-white/80 text-lg leading-relaxed mb-8">
                    Smart assistive technology for the visually impaired.
                    Navigate the world with confidence.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button
                      size="lg"
                      className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-base px-8"
                      onClick={() =>
                        document
                          .getElementById("products-section")
                          ?.scrollIntoView({ behavior: "smooth" })
                      }
                      aria-label="Shop products"
                      data-ocid="hero.primary_button"
                    >
                      Shop Products
                      <ChevronRight className="w-5 h-5 ml-1" />
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-white/50 text-white bg-white/10 hover:bg-white/20 font-bold text-base px-8 backdrop-blur-sm"
                      onClick={() =>
                        document
                          .getElementById("features-section")
                          ?.scrollIntoView({ behavior: "smooth" })
                      }
                      data-ocid="hero.secondary_button"
                    >
                      Watch Demo
                    </Button>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* Feature Highlights */}
            <section
              id="features-section"
              className="bg-primary py-14"
              aria-labelledby="features-heading"
            >
              <div className="max-w-7xl mx-auto px-6">
                <h2
                  id="features-heading"
                  className="text-center text-primary-foreground font-black text-2xl uppercase tracking-widest mb-10"
                >
                  Why BlindAssist?
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {[
                    {
                      icon: <Zap className="w-8 h-8 text-accent" />,
                      title: "Obstacle Detection",
                      desc: "Advanced ultrasonic and AI-powered sensors detect obstacles up to 3 meters away, providing instant haptic and audio feedback.",
                    },
                    {
                      icon: <Navigation className="w-8 h-8 text-accent" />,
                      title: "GPS Navigation",
                      desc: "Real-time turn-by-turn navigation through connected devices, guiding users safely through both indoor and outdoor environments.",
                    },
                    {
                      icon: <Volume2 className="w-8 h-8 text-accent" />,
                      title: "Voice Guidance",
                      desc: "Intelligent voice assistance reads signs, identifies faces, and narrates the surrounding environment in natural language.",
                    },
                  ].map((feat, i) => (
                    <motion.div
                      key={feat.title}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1, duration: 0.5 }}
                      className="text-center p-6"
                    >
                      <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        {feat.icon}
                      </div>
                      <h3 className="font-bold text-white text-lg mb-2">
                        {feat.title}
                      </h3>
                      <p className="text-primary-foreground/70 text-sm leading-relaxed">
                        {feat.desc}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* Products Section */}
            <section
              id="products-section"
              className="bg-secondary py-14"
              aria-labelledby="products-heading"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="text-center mb-8">
                  <h2
                    id="products-heading"
                    className="font-black text-3xl uppercase tracking-widest text-foreground"
                  >
                    Featured Products
                  </h2>
                  <p className="text-muted-foreground mt-2">
                    Precision-engineered assistive devices for daily
                    independence
                  </p>
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap gap-2 justify-center mb-8">
                  {categories.map((cat) => (
                    <button
                      type="button"
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                        activeCategory === cat.id
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "bg-card border border-border text-foreground/70 hover:border-primary/40 hover:text-primary"
                      }`}
                      aria-label={`Filter by ${cat.label}`}
                      data-ocid="products.filter.tab"
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Product Grid */}
                {productsLoading ? (
                  <div
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                    data-ocid="products.loading_state"
                  >
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <div
                        key={i}
                        className="bg-card rounded-xl overflow-hidden"
                      >
                        <Skeleton className="h-40 w-full" />
                        <div className="p-5 space-y-3">
                          <Skeleton className="h-5 w-3/4" />
                          <Skeleton className="h-4 w-full" />
                          <Skeleton className="h-4 w-5/6" />
                          <Skeleton className="h-8 w-full" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div
                    className="text-center py-16"
                    data-ocid="products.empty_state"
                  >
                    <p className="text-muted-foreground font-semibold">
                      No products found
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProducts.map((product, index) => (
                      <ProductCard
                        key={product.id.toString()}
                        product={product}
                        index={index}
                        onDetails={setDetailProduct}
                        onAddToCart={handleAddToCart}
                        isAddingToCart={addingId === product.id}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* About / Stats */}
            <section
              className="bg-card py-16 border-t border-border"
              aria-label="About section"
            >
              <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
                  {[
                    { value: "50,000+", label: "Happy Users" },
                    { value: "98%", label: "Satisfaction Rate" },
                    { value: "3", label: "Product Categories" },
                    { value: "24/7", label: "Support Available" },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <p className="text-4xl font-black text-accent">
                        {stat.value}
                      </p>
                      <p className="text-muted-foreground text-sm mt-1 font-medium">
                        {stat.label}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* Testimonials */}
            <section
              className="bg-secondary py-14"
              aria-labelledby="testimonials-heading"
            >
              <div className="max-w-7xl mx-auto px-6">
                <h2
                  id="testimonials-heading"
                  className="font-black text-2xl uppercase tracking-widest text-foreground text-center mb-8"
                >
                  What Our Users Say
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {[
                    {
                      name: "Marcus T.",
                      product: "UltraSense Pro Cane",
                      text: "The vibration feedback is incredibly intuitive. After just two days I felt more confident navigating downtown than I had in years.",
                      rating: 5,
                    },
                    {
                      name: "Priya S.",
                      product: "VisionAid Smart Glasses",
                      text: "The scene narration is remarkable — it described a menu I couldn't read, and told me my friend was smiling. Life-changing.",
                      rating: 5,
                    },
                    {
                      name: "Daniel R.",
                      product: "StepSense Adaptive Shoes",
                      text: "I take my morning walk without any anxiety now. The hazard alerts give me a split-second warning that makes all the difference.",
                      rating: 4,
                    },
                  ].map((t, i) => (
                    <motion.div
                      key={t.name}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-card border border-border rounded-xl p-6"
                    >
                      <StarRating rating={t.rating} />
                      <p className="mt-3 text-foreground/80 text-sm leading-relaxed italic">
                        "{t.text}"
                      </p>
                      <div className="mt-4 flex items-center gap-3">
                        <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center">
                          <span className="text-primary-foreground text-xs font-bold">
                            {t.name[0]}
                          </span>
                        </div>
                        <div>
                          <p className="font-bold text-sm text-foreground">
                            {t.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {t.product}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-8 mb-10">
            <div className="sm:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-accent/20 rounded-lg flex items-center justify-center">
                  <Accessibility className="w-4 h-4 text-accent" />
                </div>
                <span className="font-black text-lg uppercase text-white">
                  BlindAssist
                </span>
              </div>
              <p className="text-primary-foreground/60 text-sm leading-relaxed">
                Empowering independence through smart assistive technology.
              </p>
              <div className="flex gap-3 mt-4">
                {[
                  { Icon: Facebook, name: "Facebook" },
                  { Icon: Twitter, name: "Twitter" },
                  { Icon: Instagram, name: "Instagram" },
                ].map(({ Icon, name }) => (
                  <a
                    key={name}
                    href="#!"
                    className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center hover:bg-accent/20 transition-colors"
                    aria-label={`${name} social media link`}
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
            {[
              {
                title: "Shop",
                links: [
                  "Smart Sticks",
                  "Adaptive Shoes",
                  "Smart Glasses",
                  "Accessories",
                  "Bundle Deals",
                ],
              },
              {
                title: "Support",
                links: [
                  "Getting Started",
                  "User Guides",
                  "Video Tutorials",
                  "FAQ",
                  "Contact Support",
                ],
              },
              {
                title: "Resources",
                links: [
                  "Accessibility Blog",
                  "Research Papers",
                  "Partner Programs",
                  "Careers",
                  "Press Kit",
                ],
              },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="font-black text-sm uppercase tracking-widest text-white/80 mb-3">
                  {col.title}
                </h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#!"
                        className="text-primary-foreground/60 text-sm hover:text-accent transition-colors"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Separator className="bg-white/10 mb-6" />
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-primary-foreground/50">
            <p>
              © {new Date().getFullYear()} BlindAssist Store. All rights
              reserved.
            </p>
            <p>
              Built with ❤️ using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
