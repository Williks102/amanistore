
'use client';

import { categoryPath } from '@/lib/category-slug';
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRoles } from '@/hooks/use-roles';
import { BrandMark } from '@/components/BrandMark';
import { Button } from './ui/button';
import { Menu, ShoppingBag, Search, User, LogOut, X, KeyRound, ShieldCheck } from 'lucide-react';
import { useCart } from '@/hooks/use-cart';
import type { Category } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import { useUser, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Skeleton } from './ui/skeleton';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Separator } from './ui/separator';

interface HeaderProps {
  categories: Category[];
  onToggleSidebar: () => void;
}

const ListItem = React.forwardRef<
  React.ElementRef<'a'>,
  React.ComponentPropsWithoutRef<'a'>
>(({ className, title, children, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <a
          ref={ref}
          className={cn(
            'block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground',
            className
          )}
          {...props}
        >
          <div className="text-sm font-medium leading-none">{title}</div>
          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
            {children}
          </p>
        </a>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = 'ListItem';

const Header = ({ categories, onToggleSidebar }: HeaderProps) => {
  const { onOpen, items } = useCart();
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isUserLoading } = useUser();
  const { hasStaffAccess, roles } = useRoles();
  const canValidateDelivery = !!roles && (roles.admin || roles.orderManager);
  const auth = useAuth();
  const pathname = usePathname();

  const handleLogout = async () => {
    await signOut(auth);
  };
  
  const navLinks = [
    { href: '/', label: 'Accueil' },
    { href: '/shop', label: 'Boutique' },
    { href: '/contact', label: 'Contact' },
  ];

  const UserMenu = () => {
    if (isUserLoading) {
      return <Skeleton className="h-8 w-8 rounded-full" />;
    }

    if (!user) {
      return (
        <Button variant="ghost" asChild>
            <Link href="/login" className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4" />
                <span>Connexion</span>
            </Link>
        </Button>
      );
    }

    return (
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-11 w-11 rounded-full">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user.photoURL || undefined} alt={user.displayName || user.email || 'User'} />
              <AvatarFallback>{(user.email || 'U').charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuItem disabled>
            <p className="font-medium">Connecté en tant que</p>
            <p className="text-sm text-muted-foreground truncate">{user.email}</p>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
              <User className="mr-2 h-4 w-4" />
              <span>Mon Compte</span>
            </Link>
          </DropdownMenuItem>
          {hasStaffAccess && (
            <DropdownMenuItem asChild>
                <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    <span>Admin</span>
                </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Déconnexion</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };
  
  const MobileMenuContent = () => (
    <div className="flex flex-col h-full">
        <SheetHeader className="p-4 border-b">
            <SheetTitle className="text-left">Menu</SheetTitle>
        </SheetHeader>
        <div className="flex-grow p-4 space-y-4 overflow-y-auto">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Accès rapide</p>
              <div className="flex flex-col items-start gap-2">
                 <UserMenu />
                 {canValidateDelivery && (
                   <Button variant="ghost" asChild>
                      <Link href="/validate-delivery" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 text-base">
                        <KeyRound className="h-5 w-5" />
                        Valider Livraison
                      </Link>
                   </Button>
                 )}
              </div>
            </div>
            <Separator />

            {navLinks.map(link => (
                <Link
                    key={link.href}
                    href={link.href}
                    className="flex min-h-11 items-center text-lg font-medium text-foreground hover:text-primary"
                    onClick={() => setMobileMenuOpen(false)}
                >
                    {link.label}
                </Link>
            ))}
            
            <Separator />
            <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="categories">
                    <AccordionTrigger className="text-lg font-medium">Catégories</AccordionTrigger>
                    <AccordionContent className="pl-4">
                        <div className="flex flex-col mt-2">
                        {categories.map((category) => (
                            <Link
                                key={category.id}
                                href={categoryPath(category, categories)}
                                className="flex min-h-11 items-center text-base text-muted-foreground hover:text-primary"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {category.name}
                            </Link>
                        ))}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
             <Button variant="outline" className="w-full" onClick={() => { onToggleSidebar(); setMobileMenuOpen(false); }}>
                <Search className="mr-2 h-4 w-4"/> Filtrer & Rechercher
            </Button>
        </div>
    </div>
  );

  return (
    <header className="sticky top-0 z-50">
      {/* Top Bar */}
      <div className="bg-muted text-muted-foreground text-sm hidden md:block">
        <div className="container mx-auto px-4 flex justify-end items-center h-12 gap-4">
           {canValidateDelivery && (
            <>
              <Button variant="ghost" asChild size="sm">
                <Link href="/validate-delivery" className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4" />
                  Valider Livraison
                </Link>
              </Button>
              <Separator orientation="vertical" className="h-6"/>
            </>
          )}
          <UserMenu />
        </div>
      </div>
      
      {/* Main Nav Bar */}
      <div className="bg-background/95 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 flex justify-between items-center gap-4 py-4 relative">
          <div className="flex items-center gap-2">
            {/* Mobile Menu Trigger */}
            <div className="md:hidden">
               <Sheet open={isMobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="h-6 w-6" />
                    <span className="sr-only">Ouvrir le menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-full max-w-sm p-0">
                  <MobileMenuContent />
                </SheetContent>
              </Sheet>
            </div>
            {/* Logo */}
            <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-xl font-headline font-bold text-primary">
              <BrandMark className="h-8 w-8" />
              Amani's
            </Link>
          </div>

          {/* Center Section: Desktop Nav */}
          <NavigationMenu className="hidden md:flex">
            <NavigationMenuList>
              <NavigationMenuItem>
                  <NavigationMenuLink asChild
                  className={cn(
                      navigationMenuTriggerStyle(),
                      'transition-colors hover:text-primary',
                      pathname === '/' ? 'text-primary' : 'text-muted-foreground'
                  )}>
                  <Link href="/">
                      Accueil
                  </Link>
                  </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                  <NavigationMenuLink asChild
                  className={cn(
                      navigationMenuTriggerStyle(),
                      'transition-colors hover:text-primary',
                      pathname === '/shop' ? 'text-primary' : 'text-muted-foreground'
                  )}>
                  <Link href="/shop">
                      Boutique
                  </Link>
                  </NavigationMenuLink>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger 
                  className={cn('transition-colors hover:text-primary text-muted-foreground', pathname.startsWith('/categorie') && 'text-primary')}
                >
                  Catégories
                  </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] ">
                    {categories.map((category) => (
                      <ListItem key={category.id} title={category.name} href={categoryPath(category, categories)}>
                          Découvrez notre sélection de {category.name.toLowerCase()}
                      </ListItem>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem>
                  <NavigationMenuLink asChild
                  className={cn(
                      navigationMenuTriggerStyle(),
                      'transition-colors hover:text-primary',
                      pathname === '/contact' ? 'text-primary' : 'text-muted-foreground'
                  )}>
                  <Link href="/contact">
                      Contact
                  </Link>
                  </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          {/* Right Section: Icons */}
          <div className="flex items-center gap-1 md:gap-2">
             <Button variant="ghost" size="icon" onClick={onToggleSidebar} className="hidden md:inline-flex">
              <Search className="h-5 w-5" />
              <span className="sr-only">Filtrer et Rechercher</span>
            </Button>
            
            <Button variant="ghost" size="icon" onClick={onOpen} className="relative">
              <ShoppingBag className="h-6 w-6" />
              {items.length > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform bg-red-600 rounded-full">
                  {items.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              )}
              <span className="sr-only">Ouvrir le panier</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
