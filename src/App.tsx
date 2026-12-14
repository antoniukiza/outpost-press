import { useEffect } from "react"
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom"
import { Footer } from "@/components/Footer"
import { Header } from "@/components/Header"
import { Toaster } from "@/components/ui/sonner"
import { AuthProvider } from "@/lib/auth"
import { CatalogProvider } from "@/lib/catalog"
import { supabaseConfigured } from "@/lib/supabase"
import { CartProvider } from "@/lib/cart"
import { WishlistProvider } from "@/lib/wishlist"
import { Account } from "@/pages/Account"
import { Home } from "@/pages/Home"
import { Login } from "@/pages/Login"
import { Product } from "@/pages/Product"
import { Shop } from "@/pages/Shop"
import { SignUp } from "@/pages/SignUp"
import { Topic } from "@/pages/Topic"
import { Wishlist } from "@/pages/Wishlist"

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function SetupNeeded() {
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-24 text-lg">
      <h1 className="text-2xl">supabase isn’t connected yet</h1>
      <p>
        copy <code>.env.example</code> to <code>.env.local</code>, fill in <code>VITE_SUPABASE_URL</code> and{" "}
        <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>, then restart <code>npm run dev</code>.
      </p>
    </main>
  )
}

export default function App() {
  if (!supabaseConfigured) return <SetupNeeded />
  return (
    <BrowserRouter>
      <AuthProvider>
        <CatalogProvider>
          <WishlistProvider>
            <CartProvider>
              <ScrollToTop />
              {/* footer sits at the bottom even when a page is short */}
              <div className="flex min-h-dvh flex-col">
                <Header />
                <div className="flex-1">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/shop/:category" element={<Shop />} />
                    <Route path="/topic/:topic" element={<Topic />} />
                    <Route path="/product/:slug" element={<Product />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<SignUp />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/account" element={<Account />} />
                    <Route path="*" element={<Home />} />
                  </Routes>
                </div>
                <Footer />
              </div>
              <Toaster position="bottom-right" />
            </CartProvider>
          </WishlistProvider>
        </CatalogProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
