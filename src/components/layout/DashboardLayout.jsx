// src/components/layout/DashboardLayout.jsx
import React from "react"
import { NavLink, Outlet } from "react-router-dom"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import Button from "@/components/ui/button"
import ThemeToggle from "@/components/ui/theme-toggle"
import logoFull from '@/assets/logo/icon2.png'
import {
  Home, Menu, ShoppingCart, Users, LineChart,
  Settings, Receipt, Truck, Wallet, ChevronDown, LogOut, User as UserIcon
} from "lucide-react"
import { Toaster } from "@/components/ui/toaster"
import { useAuth } from "@/contexts/AuthContext"


const navItems = [
  { to: "/dashboard", icon: Home, label: "Dashboard" },
  { to: "/sales", icon: ShoppingCart, label: "Vendas" },
  { to: "/products", icon: Wallet, label: "Estoque" }, // se quiser manter Package, troque aqui
  { to: "/purchases", icon: Truck, label: "Compras" },
  { to: "/customers", icon: Users, label: "Fiado" },
  { to: "/expenses", icon: Receipt, label: "Despesas" },
  { to: "/cash-flow", icon: Wallet, label: "Caixa" },
  { to: "/reports", icon: LineChart, label: "Relatórios" },
  { to: "/settings", icon: Settings, label: "Configurações" },
]

const NavItem = ({ to, icon: Icon, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 rounded-lg px-3 py-2 transition-colors ${
        isActive
          ? "bg-white text-blue-600 font-semibold"
          : "text-white/90 hover:bg-blue-700 hover:text-white"
      }`
    }
  >
    <Icon className="h-4 w-4" />
    {label}
  </NavLink>
)

function ProfileMenu() {
  const { user, signOut } = useAuth()
  const [open, setOpen] = React.useState(false)
  const btnRef = React.useRef(null)
  const menuRef = React.useRef(null)

  // fecha por clique fora ou ESC
  React.useEffect(() => {
    function onDocClick(e) {
      if (!open) return
      const t = e.target
      if (menuRef.current?.contains(t) || btnRef.current?.contains(t)) return
      setOpen(false)
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onDocClick)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDocClick)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const logout = async () => {
    await signOut()
    window.location.href = "/auth"
  }

  return (
    <div className="relative">
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted/60"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <div className="size-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white grid place-items-center">
          <UserIcon className="h-4 w-4" />
        </div>
        <span className="hidden sm:block max-w-[9rem] truncate text-sm font-medium">
          {user?.name?.split(" ")[0] || "Perfil"}
        </span>
        <ChevronDown className="h-4 w-4" />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          className="absolute right-0 mt-2 w-44 rounded-md border bg-popover text-popover-foreground shadow-lg z-50 overflow-hidden"
        >
          <button
            className="w-full text-left px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground flex items-center gap-2"
            onClick={() => { setOpen(false); window.location.href = "/settings" }}
            role="menuitem"
          >
            <UserIcon className="h-4 w-4" /> Meu perfil
          </button>
          <button
            className="w-full text-left px-3 py-2 text-sm text-destructive hover:bg-destructive hover:text-destructive-foreground flex items-center gap-2"
            onClick={logout}
            role="menuitem"
          >
            <LogOut className="h-4 w-4" /> Sair
          </button>
        </div>
      )}
    </div>
  )
}

export default function DashboardLayout() {
  const { user, currentEstablishment } = useAuth()

  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      {/* Sidebar fixa */}
      <aside className="hidden md:flex fixed left-0 top-0 h-screen w-[220px] lg:w-[280px] bg-blue-600 text-white">
        <div className="flex h-full flex-col gap-2 w-full">
          <div className="flex h-14 items-center border-b border-blue-500/40 px-4 lg:h-[60px] lg:px-6">
            {<NavLink to="/dashboard" className="flex items-center gap-2 font-bold">
              <img src={logoFull} alt="Clareza" className="h-12 w-12" />
              <span>Clareza</span>
            </NavLink>}
          </div>
          <nav className="flex-1 grid items-start px-2 text-sm font-medium lg:px-4 overflow-y-auto">
            {navItems.map((item) => (
              <NavItem key={item.to} {...item} />
            ))}
          </nav>
        </div>
      </aside>

      {/* área à direita da sidebar */}
      <div className="md:ml-[220px] lg:ml-[280px]">
        {/* Header fixo/responsivo */}
        <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b bg-background/90 backdrop-blur px-4 lg:h-[60px] lg:px-6">
          {/* mobile menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Abrir menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col bg-blue-600 text-white">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2 font-bold">
                  {<img src={logoFull} alt="Clareza" className="h-12 w-12" />}
                  <span>Clareza</span>
                </SheetTitle>
              </SheetHeader>
              <nav className="grid gap-2 text-lg font-medium mt-4">
                {navItems.map((item) => (
                  <NavItem key={item.to} {...item} />
                ))}
              </nav>
            </SheetContent>
          </Sheet>

          {/* Boas-vindas + estabelecimento (responsivo) */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-col">
              <h2 className="truncate text-sm sm:text-base md:text-lg font-semibold">
                Bem-vindo{user?.name ? `, ${user.name.split(" ")[0]}` : ""} 👋
              </h2>
              {currentEstablishment?.name && (
                <p className="truncate text-xs sm:text-sm text-muted-foreground">
                  Estabelecimento:{" "}
                  <span className="font-medium">{currentEstablishment.name}</span>
                </p>
              )}
            </div>
          </div>

          {/* ações à direita */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <ProfileMenu />
          </div>
        </header>

        {/* conteúdo */}
        <main className="min-h-[calc(100vh-56px)] lg:min-h-[calc(100vh-60px)] p-4 lg:p-6 overflow-y-auto">
          <Outlet />
        </main>
        <Toaster />
      </div>
    </div>
  )
}
