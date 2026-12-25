import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  Check,
  ChefHat,
  Clock3,
  Heart,
  House,
  Plus,
  Search,
  ShoppingBasket,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";
import { categories, Recipe, RecipeCategory, ShoppingItem, starterRecipes, totalMinutes } from "@milliondolor/shared";

type View = "Home" | "All recipes" | "Saved" | "Shopping list";
const RECIPES_KEY = "mise.recipes.v1";
const FAVORITES_KEY = "mise.favorites.v1";
const SHOPPING_KEY = "mise.shopping.v1";

function readStored<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function useStoredState<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => readStored(key, fallback));
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue] as const;
}

function App() {
  const [recipes, setRecipes] = useStoredState<Recipe[]>(RECIPES_KEY, starterRecipes);
  const [favorites, setFavorites] = useStoredState<string[]>(FAVORITES_KEY, ["lemon-ricotta-pancakes", "creamy-lemon-orzo"]);
  const [shopping, setShopping] = useStoredState<ShoppingItem[]>(SHOPPING_KEY, []);
  const [view, setView] = useState<View>("Home");
  const [activeCategory, setActiveCategory] = useState<RecipeCategory | "All">("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Recipe | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [toast, setToast] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2300);
  };

  const visibleRecipes = useMemo(() => {
    let result = recipes;
    if (view === "Saved") result = result.filter((recipe) => favorites.includes(recipe.id));
    if (activeCategory !== "All") result = result.filter((recipe) => recipe.category === activeCategory);
    if (query.trim()) {
      const term = query.toLowerCase();
      result = result.filter((recipe) => `${recipe.title} ${recipe.category} ${recipe.description} ${recipe.tags.join(" ")}`.toLowerCase().includes(term));
    }
    return result;
  }, [activeCategory, favorites, query, recipes, view]);

  const toggleFavorite = (id: string) => {
    const saving = !favorites.includes(id);
    setFavorites((current) => saving ? [...current, id] : current.filter((item) => item !== id));
    notify(saving ? "Saved to your favorites" : "Removed from your favorites");
  };

  const addToShopping = (recipe: Recipe) => {
    setShopping((current) => {
      const present = new Set(current.map((item) => item.name.toLowerCase()));
      const additions = recipe.ingredients
        .filter((name) => !present.has(name.toLowerCase()))
        .map((name, index) => ({ id: `${recipe.id}-${Date.now()}-${index}`, name, checked: false }));
      return [...current, ...additions];
    });
    setSelected(null);
    setView("Shopping list");
    notify("Ingredients added to your list");
  };

  const addRecipe = (recipe: Recipe) => {
    setRecipes((current) => [recipe, ...current]);
    setActiveCategory("All");
    setView("All recipes");
    setShowAdd(false);
    notify("Recipe added to your notebook");
  };

  const toggleShoppingItem = (id: string) => setShopping((current) => current.map((item) => item.id === id ? { ...item, checked: !item.checked } : item));
  const removeShoppingItem = (id: string) => setShopping((current) => current.filter((item) => item.id !== id));
  const clearChecked = () => setShopping((current) => current.filter((item) => !item.checked));

  const dateLabel = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  const navItems: { label: View; icon: typeof House }[] = [
    { label: "Home", icon: House },
    { label: "All recipes", icon: Bookmark },
    { label: "Saved", icon: Heart },
    { label: "Shopping list", icon: ShoppingBasket },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark"><ChefHat size={23} strokeWidth={1.8} /></div>
          <span>mise<span className="brand-period">.</span></span>
        </div>
        <div className="sidebar-label">YOUR KITCHEN</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon }) => (
            <button className={`nav-item ${view === label ? "selected" : ""}`} key={label} onClick={() => { setView(label); setActiveCategory("All"); }}>
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {label === "Saved" && favorites.length > 0 && <span className="nav-count">{favorites.length}</span>}
              {label === "Shopping list" && shopping.length > 0 && <span className="nav-count">{shopping.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-spacer" />
        <div className="kitchen-note">
          <div className="note-sparkle"><Sparkles size={15} /></div>
          <p className="note-title">A little kitchen note</p>
          <p className="note-copy">Good food is even better when it’s shared.</p>
          <div className="note-signoff">KEEP COOKING <span>↗</span></div>
        </div>
        <div className="profile-row">
          <div className="profile-avatar">M</div>
          <div><div className="profile-name">My kitchen</div><div className="profile-sub">Personal collection</div></div>
          <span className="profile-dots">•••</span>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="mobile-brand"><div className="brand-mark"><ChefHat size={21} /></div><span>mise<span className="brand-period">.</span></span></div>
          <div className="date-label"><span className="date-dot" />{dateLabel}</div>
          <div className="top-actions">
            <label className="search-box"><Search size={17} /><input ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a recipe..." aria-label="Find a recipe" /><kbd>⌘ K</kbd></label>
            <button className="add-button" onClick={() => setShowAdd(true)}><Plus size={17} /> <span>Add recipe</span></button>
          </div>
        </header>

        {view === "Shopping list" ? (
          <section className="page-content shopping-page">
            <div className="page-heading-row"><div><p className="eyebrow">THE MARKET RUN</p><h1>Your shopping list<span className="heading-period">.</span></h1><p className="heading-sub">A little prep makes dinner feel effortless.</p></div><div className="shopping-bag"><ShoppingBasket size={25} /><span>{shopping.filter((item) => !item.checked).length} left</span></div></div>
            <div className="shopping-layout">
              <div className="shopping-card">
                <div className="shopping-card-head"><div><h2>Ingredients</h2><p>{shopping.length ? `${shopping.length} items on your list` : "Your list is ready for a recipe"}</p></div>{shopping.some((item) => item.checked) && <button className="text-button" onClick={clearChecked}>Clear checked</button>}</div>
                {shopping.length ? <div className="shopping-items">{shopping.map((item) => <div className={`shopping-row ${item.checked ? "checked" : ""}`} key={item.id}><button className="check-circle" aria-label={item.checked ? `Uncheck ${item.name}` : `Check ${item.name}`} onClick={() => toggleShoppingItem(item.id)}>{item.checked && <Check size={14} />}</button><span>{item.name}</span><button className="remove-item" aria-label={`Remove ${item.name}`} onClick={() => removeShoppingItem(item.id)}><X size={16} /></button></div>)}</div> : <div className="shopping-empty"><div className="empty-icon"><ShoppingBasket size={25} /></div><h3>Nothing on the list yet</h3><p>Open a recipe and add its ingredients here.</p><button className="outline-button" onClick={() => setView("All recipes")}>Explore recipes <ArrowRight size={15} /></button></div>}
              </div>
              <aside className="shopping-tip"><div className="tip-icon"><Sparkles size={17} /></div><p className="eyebrow">A GOOD HABIT</p><h3>Shop your pantry first.</h3><p>Check off what you already have, then take the rest with you.</p><div className="tip-bottom"><span>MADE FOR REAL LIFE</span><span>✳</span></div></aside>
            </div>
          </section>
        ) : (
          <section className="page-content">
            {view === "Home" && <>
              <div className="welcome-row"><div><p className="eyebrow">YOUR PERSONAL RECIPE BOOK</p><h1>A little more joy,<br /><em>one meal at a time.</em></h1><p className="welcome-copy">All the things you love to cook, in one lovely place.</p></div><div className="welcome-stats"><div className="stat-big">{recipes.length.toString().padStart(2, "0")}</div><div className="stat-label">RECIPES<br />COLLECTED</div><div className="stat-rule" /><div className="stat-big small-stat">{favorites.length.toString().padStart(2, "0")}</div><div className="stat-label">WORTH<br />SAVING</div></div></div>
              <div className="feature-banner">
                <img src={recipes.find((recipe) => recipe.id === "creamy-lemon-orzo")?.imageUrl} alt="Creamy lemon orzo" />
                <div className="feature-shade" />
                <div className="feature-copy"><div className="feature-kicker"><Sparkles size={14} /> A LITTLE INSPIRATION</div><h2>Tonight, made easy.</h2><p>One pan, a handful of ingredients, and something lovely on the table.</p><button className="feature-button" onClick={() => setSelected(recipes.find((recipe) => recipe.id === "creamy-lemon-orzo") ?? recipes[0])}>Make lemon orzo <ArrowRight size={16} /></button></div>
                <div className="feature-stamp"><span>GOOD<br />FOOD</span><span className="stamp-star">✳</span></div>
              </div>
            </>}

            <div className="recipes-heading"><div><p className="eyebrow">{view === "Saved" ? "YOUR KEEPERS" : view === "All recipes" ? "YOUR COLLECTION" : "FROM YOUR COLLECTION"}</p><h2>{view === "Saved" ? "Saved with love" : view === "All recipes" ? "All your recipes" : "Recipes to come back to"}<span className="heading-period">.</span></h2></div>{view === "Home" && <button className="view-all" onClick={() => { setView("All recipes"); setActiveCategory("All"); }}>View all recipes <ArrowRight size={16} /></button>}</div>
            <div className="filter-row"><div className="category-filters"><button className={`filter-chip ${activeCategory === "All" ? "active" : ""}`} onClick={() => setActiveCategory("All")}>Everything <span>{recipes.length}</span></button>{categories.map((category) => <button key={category} className={`filter-chip ${activeCategory === category ? "active" : ""}`} onClick={() => setActiveCategory(category)}>{category}</button>)}</div><button className="filter-icon" title="Filters"><SlidersHorizontal size={16} /></button></div>
            <div className="recipe-grid">{visibleRecipes.slice(0, view === "Home" ? 6 : undefined).map((recipe, index) => <RecipeCard key={recipe.id} recipe={recipe} index={index} saved={favorites.includes(recipe.id)} onClick={() => setSelected(recipe)} onFavorite={() => toggleFavorite(recipe.id)} />)}</div>
            {visibleRecipes.length === 0 && <div className="no-results"><div className="empty-icon"><Search size={23} /></div><h3>No recipes found</h3><p>Try a different search or category.</p><button className="text-button" onClick={() => { setQuery(""); setActiveCategory("All"); }}>Clear filters</button></div>}
          </section>
        )}
      </main>

      <nav className="mobile-nav" aria-label="Mobile navigation">{navItems.map(({ label, icon: Icon }) => <button key={label} className={view === label ? "mobile-nav-active" : ""} onClick={() => { setView(label); setActiveCategory("All"); }}><Icon size={20} strokeWidth={1.8} /><span>{label === "Shopping list" ? "List" : label === "All recipes" ? "Recipes" : label}</span></button>)}<button onClick={() => setShowAdd(true)}><Plus size={20} /><span>Add</span></button></nav>

      {selected && <RecipeModal recipe={selected} saved={favorites.includes(selected.id)} onClose={() => setSelected(null)} onFavorite={() => toggleFavorite(selected.id)} onAddToShopping={() => addToShopping(selected)} />}
      {showAdd && <AddRecipeModal onClose={() => setShowAdd(false)} onAdd={addRecipe} />}
      {toast && <div className="toast"><span className="toast-check"><Check size={14} /></span>{toast}</div>}
    </div>
  );
}

function RecipeCard({ recipe, index, saved, onClick, onFavorite }: { recipe: Recipe; index: number; saved: boolean; onClick: () => void; onFavorite: () => void }) {
  return <article className="recipe-card" style={{ animationDelay: `${Math.min(index * 45, 300)}ms` }}>
    <button className="card-image-button" onClick={onClick} aria-label={`Open ${recipe.title}`}><img className="card-image" src={recipe.imageUrl} alt={recipe.title} loading="lazy" /><span className="category-pill">{recipe.category}</span></button>
    <button className={`favorite-button ${saved ? "is-favorite" : ""}`} onClick={onFavorite} aria-label={saved ? "Remove from saved recipes" : "Save recipe"}><Heart size={17} fill={saved ? "currentColor" : "none"} /></button>
    <button className="card-body" onClick={onClick}><div className="card-title-row"><h3>{recipe.title}</h3><span className="card-arrow"><ArrowRight size={15} /></span></div><p>{recipe.description}</p><div className="card-meta"><span><Clock3 size={14} /> {totalMinutes(recipe)} min</span><span><UsersRound size={14} /> {recipe.servings} servings</span><span className="rating">★ {recipe.rating.toFixed(1)}</span></div></button>
  </article>;
}

function RecipeModal({ recipe, saved, onClose, onFavorite, onAddToShopping }: { recipe: Recipe; saved: boolean; onClose: () => void; onFavorite: () => void; onAddToShopping: () => void }) {
  const [checked, setChecked] = useState<string[]>([]);
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><article className="recipe-modal" role="dialog" aria-modal="true" aria-label={recipe.title}>
    <button className="modal-close" onClick={onClose} aria-label="Close recipe"><X size={19} /></button>
    <div className="modal-photo"><img src={recipe.imageUrl} alt={recipe.title} /><span className="category-pill">{recipe.category}</span></div>
    <div className="modal-content"><div className="modal-title-row"><div><p className="eyebrow">A RECIPE TO KEEP</p><h2>{recipe.title}</h2><p className="modal-description">{recipe.description}</p></div><button className={`modal-save ${saved ? "is-favorite" : ""}`} onClick={onFavorite} aria-label={saved ? "Unsave recipe" : "Save recipe"}><Heart size={19} fill={saved ? "currentColor" : "none"} /></button></div>
      <div className="recipe-facts"><span><Clock3 size={16} /> {totalMinutes(recipe)} min</span><span><UsersRound size={16} /> {recipe.servings} servings</span><span>★ {recipe.rating.toFixed(1)}</span><span>{recipe.difficulty}</span></div>
      <div className="detail-columns"><section><div className="section-title"><h3>Gather your ingredients</h3><span>{recipe.ingredients.length} items</span></div><div className="ingredient-list">{recipe.ingredients.map((ingredient) => <button className={`ingredient-row ${checked.includes(ingredient) ? "done" : ""}`} key={ingredient} onClick={() => setChecked((current) => current.includes(ingredient) ? current.filter((item) => item !== ingredient) : [...current, ingredient])}><span className="ingredient-check">{checked.includes(ingredient) && <Check size={12} />}</span>{ingredient}</button>)}</div><button className="shopping-cta" onClick={onAddToShopping}><ShoppingBasket size={17} /> Add ingredients to list</button></section>
        <section className="method-section"><div className="section-title"><h3>Let’s make it</h3><span>{recipe.steps.length} steps</span></div><ol className="step-list">{recipe.steps.map((step, index) => <li key={step}><span className="step-number">{String(index + 1).padStart(2, "0")}</span><p>{step}</p></li>)}</ol></section></div>
    </div>
  </article></div>;
}

function AddRecipeModal({ onClose, onAdd }: { onClose: () => void; onAdd: (recipe: Recipe) => void }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<RecipeCategory>("Dinner");
  const [description, setDescription] = useState("");
  const [ingredientsText, setIngredientsText] = useState("");
  const [stepsText, setStepsText] = useState("");
  const [minutes, setMinutes] = useState("30");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    const ingredients = ingredientsText.split("\n").map((line) => line.trim()).filter(Boolean);
    const steps = stepsText.split("\n").map((line) => line.trim()).filter(Boolean);
    onAdd({
      id: `my-recipe-${Date.now()}`,
      title: title.trim(), category, description: description.trim() || "A new favorite from your kitchen.",
      prepMinutes: Number(minutes) || 30, cookMinutes: 0, servings: 2, difficulty: "Easy", rating: 5,
      imageUrl: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1000&q=85",
      ingredients: ingredients.length ? ingredients : ["Add your ingredients here"],
      steps: steps.length ? steps : ["Add your cooking steps here."], tags: ["My recipe"],
    });
  };

  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><form className="add-modal" onSubmit={submit} role="dialog" aria-modal="true" aria-label="Add a recipe">
    <div className="add-modal-head"><div><p className="eyebrow">A NEW PAGE IN YOUR NOTEBOOK</p><h2>Add a recipe<span className="heading-period">.</span></h2></div><button type="button" className="modal-close inline-close" onClick={onClose} aria-label="Close"><X size={19} /></button></div>
    <div className="form-grid"><label className="form-field full-field">Recipe name<input required autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Sunday lemon cake" /></label>
      <label className="form-field">Category<select value={category} onChange={(event) => setCategory(event.target.value as RecipeCategory)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="form-field">Total time (minutes)<input type="number" min="1" value={minutes} onChange={(event) => setMinutes(event.target.value)} /></label>
      <label className="form-field full-field">A few words about it<input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What makes this one special?" /></label>
      <label className="form-field full-field">Ingredients <span>one per line</span><textarea required rows={4} value={ingredientsText} onChange={(event) => setIngredientsText(event.target.value)} placeholder={'2 cups flour\n1 lemon, zested\nA pinch of salt'} /></label>
      <label className="form-field full-field">Method <span>one step per line</span><textarea required rows={4} value={stepsText} onChange={(event) => setStepsText(event.target.value)} placeholder={'Whisk together the dry ingredients.\nFold in the wet ingredients.\nBake until golden.'} /></label>
    </div>
    <div className="form-footer"><span>Saved on this device</span><button className="add-button" type="submit"><Plus size={17} /> Save recipe</button></div>
  </form></div>;
}

export default App;
