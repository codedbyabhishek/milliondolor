import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { categories, Recipe, RecipeCategory, ShoppingItem, starterRecipes, totalMinutes } from "@milliondolor/shared";
import { useEffect, useMemo, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import type { ReactNode } from "react";

type Screen = "Home" | "Saved" | "List";
const KEYS = { recipes: "mise.recipes.v1", favorites: "mise.favorites.v1", shopping: "mise.shopping.v1" };
const ink = "#263329";
const muted = "#858c81";
const forest = "#314c38";
const clay = "#c66c4c";

function App() {
  const [recipes, setRecipes] = useState<Recipe[]>(starterRecipes);
  const [favorites, setFavorites] = useState<string[]>(["lemon-ricotta-pancakes", "creamy-lemon-orzo"]);
  const [shopping, setShopping] = useState<ShoppingItem[]>([]);
  const [screen, setScreen] = useState<Screen>("Home");
  const [category, setCategory] = useState<RecipeCategory | "All">("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Recipe | null>(null);
  const [adding, setAdding] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([AsyncStorage.getItem(KEYS.recipes), AsyncStorage.getItem(KEYS.favorites), AsyncStorage.getItem(KEYS.shopping)])
      .then(([storedRecipes, storedFavorites, storedShopping]) => {
        if (!alive) return;
        if (storedRecipes) setRecipes(JSON.parse(storedRecipes));
        if (storedFavorites) setFavorites(JSON.parse(storedFavorites));
        if (storedShopping) setShopping(JSON.parse(storedShopping));
      })
      .catch(() => undefined)
      .finally(() => alive && setReady(true));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.multiSet([[KEYS.recipes, JSON.stringify(recipes)], [KEYS.favorites, JSON.stringify(favorites)], [KEYS.shopping, JSON.stringify(shopping)]]).catch(() => undefined);
  }, [favorites, recipes, ready, shopping]);

  const visibleRecipes = useMemo(() => {
    let list = screen === "Saved" ? recipes.filter((recipe) => favorites.includes(recipe.id)) : recipes;
    if (category !== "All") list = list.filter((recipe) => recipe.category === category);
    const term = query.trim().toLowerCase();
    if (term) list = list.filter((recipe) => `${recipe.title} ${recipe.category} ${recipe.description} ${recipe.tags.join(" ")}`.toLowerCase().includes(term));
    return list;
  }, [category, favorites, query, recipes, screen]);

  const toggleFavorite = (id: string) => setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const addShopping = (recipe: Recipe) => {
    setShopping((current) => {
      const present = new Set(current.map((item) => item.name.toLowerCase()));
      const fresh = recipe.ingredients.filter((name) => !present.has(name.toLowerCase())).map((name, i) => ({ id: `${recipe.id}-${Date.now()}-${i}`, name, checked: false }));
      return [...current, ...fresh];
    });
    setSelected(null);
    setScreen("List");
  };
  const toggleItem = (id: string) => setShopping((current) => current.map((item) => item.id === id ? { ...item, checked: !item.checked } : item));

  return <SafeAreaProvider><SafeAreaView style={styles.safe} edges={["top", "left", "right"]}><StatusBar barStyle="dark-content" />
    <View style={styles.header}>
      <View style={styles.brand}><View style={styles.brandMark}><Ionicons name="restaurant-outline" size={20} color="#fff" /></View><Text style={styles.brandText}>mise<Text style={{ color: clay }}>.</Text></Text></View>
      <Pressable style={styles.headerAdd} onPress={() => setAdding(true)}><Ionicons name="add" size={23} color="#fff" /></Pressable>
    </View>
    {screen === "List" ? <ShoppingScreen shopping={shopping} onToggle={toggleItem} onRemove={(id) => setShopping((items) => items.filter((item) => item.id !== id))} onExplore={() => setScreen("Home")} /> : <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.eyebrow}>{screen === "Saved" ? "YOUR KEEPERS" : "YOUR PERSONAL RECIPE BOOK"}</Text>
      <Text style={styles.headline}>{screen === "Saved" ? "Saved with love." : "A little more joy,\none meal at a time."}</Text>
      <Text style={styles.subhead}>{screen === "Saved" ? "The recipes you want to make again." : "All the things you love to cook, in one lovely place."}</Text>
      {screen === "Home" && <Pressable style={styles.feature} onPress={() => setSelected(recipes.find((recipe) => recipe.id === "creamy-lemon-orzo") ?? recipes[0])}>
        <Image source={{ uri: recipes.find((recipe) => recipe.id === "creamy-lemon-orzo")?.imageUrl }} style={styles.featureImage} />
        <View style={styles.featureShade} />
        <View style={styles.featureContent}><View style={styles.featureEyebrow}><Ionicons name="sparkles-outline" color="#dbe3c9" size={14} /><Text style={styles.featureEyebrowText}>A LITTLE INSPIRATION</Text></View><Text style={styles.featureTitle}>Tonight, made easy.</Text><Text style={styles.featureCopy}>One pan and something lovely on the table.</Text><View style={styles.featureButton}><Text style={styles.featureButtonText}>Make lemon orzo</Text><Ionicons name="arrow-forward" size={14} color={forest} /></View></View>
      </Pressable>}
      <View style={styles.sectionHeader}><View><Text style={styles.sectionEyebrow}>{screen === "Saved" ? "YOUR FAVORITES" : "FROM YOUR COLLECTION"}</Text><Text style={styles.sectionTitle}>{screen === "Saved" ? "Saved recipes" : "Find your next favorite"}<Text style={{ color: clay }}>.</Text></Text></View><Text style={styles.recipeCount}>{visibleRecipes.length} recipes</Text></View>
      <View style={styles.search}><Ionicons name="search-outline" size={18} color="#8e9689" /><TextInput value={query} onChangeText={setQuery} placeholder="Search recipes or ingredients" placeholderTextColor="#a6aca2" style={styles.searchInput} returnKeyType="search" /></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>{["All", ...categories].map((item) => <Pressable key={item} onPress={() => setCategory(item as RecipeCategory | "All")} style={[styles.categoryChip, category === item && styles.categoryChipActive]}><Text style={[styles.categoryText, category === item && styles.categoryTextActive]}>{item === "All" ? "Everything" : item}</Text></Pressable>)}</ScrollView>
      <View style={styles.recipeGrid}>{visibleRecipes.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} saved={favorites.includes(recipe.id)} onOpen={() => setSelected(recipe)} onFavorite={() => toggleFavorite(recipe.id)} />)}</View>
      {!visibleRecipes.length && <View style={styles.empty}><Ionicons name="search-outline" size={24} color="#71866b" /><Text style={styles.emptyTitle}>No recipes found</Text><Text style={styles.emptyCopy}>Try another search or category.</Text></View>}
    </ScrollView>}
    <View style={styles.tabBar}>
      <Tab label="Home" icon="home-outline" active={screen === "Home"} onPress={() => { setScreen("Home"); setCategory("All"); }} />
      <Tab label="Saved" icon="heart-outline" active={screen === "Saved"} onPress={() => { setScreen("Saved"); setCategory("All"); }} badge={favorites.length || undefined} />
      <Tab label="Shopping" icon="basket-outline" active={screen === "List"} onPress={() => setScreen("List")} badge={shopping.filter((item) => !item.checked).length || undefined} />
    </View>
    <Modal visible={!!selected} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setSelected(null)}>{selected && <RecipeDetail recipe={selected} saved={favorites.includes(selected.id)} onClose={() => setSelected(null)} onFavorite={() => toggleFavorite(selected.id)} onAdd={() => addShopping(selected)} />}</Modal>
    <Modal visible={adding} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setAdding(false)}><AddRecipe onClose={() => setAdding(false)} onSave={(recipe) => { setRecipes((current) => [recipe, ...current]); setAdding(false); setScreen("Home"); setCategory("All"); }} /></Modal>
  </SafeAreaView></SafeAreaProvider>;
}

function RecipeCard({ recipe, saved, onOpen, onFavorite }: { recipe: Recipe; saved: boolean; onOpen: () => void; onFavorite: () => void }) {
  return <View style={styles.recipeCard}>
    <Pressable onPress={onOpen} style={styles.recipeImageWrap}><Image source={{ uri: recipe.imageUrl }} style={styles.recipeImage} /><Text style={styles.recipePill}>{recipe.category}</Text></Pressable>
    <Pressable style={styles.favButton} onPress={onFavorite}><Ionicons name={saved ? "heart" : "heart-outline"} color={saved ? clay : "#637063"} size={18} /></Pressable>
    <Pressable onPress={onOpen} style={styles.recipeInfo}><Text numberOfLines={1} style={styles.recipeTitle}>{recipe.title}</Text><Text numberOfLines={2} style={styles.recipeDescription}>{recipe.description}</Text><View style={styles.recipeMeta}><Ionicons name="time-outline" size={12} color="#8b9288" /><Text style={styles.recipeMetaText}>{totalMinutes(recipe)} min</Text><Text style={styles.recipeRating}>★ {recipe.rating.toFixed(1)}</Text></View></Pressable>
  </View>;
}

function Tab({ label, icon, active, onPress, badge }: { label: string; icon: keyof typeof Ionicons.glyphMap; active: boolean; onPress: () => void; badge?: number }) {
  return <Pressable style={styles.tab} onPress={onPress}><View>{<Ionicons name={icon} size={21} color={active ? forest : "#9da399"} />}{!!badge && <View style={styles.badge}><Text style={styles.badgeText}>{badge > 9 ? "9+" : badge}</Text></View>}</View><Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text></Pressable>;
}

function ShoppingScreen({ shopping, onToggle, onRemove, onExplore }: { shopping: ShoppingItem[]; onToggle: (id: string) => void; onRemove: (id: string) => void; onExplore: () => void }) {
  return <ScrollView contentContainerStyle={styles.shoppingContent}><Text style={styles.eyebrow}>THE MARKET RUN</Text><Text style={styles.headline}>Your shopping list<Text style={{ color: clay }}>.</Text></Text><Text style={styles.subhead}>A little prep makes dinner feel effortless.</Text>
    <View style={styles.shoppingPanel}><View style={styles.shoppingPanelHead}><View><Text style={styles.shoppingTitle}>Ingredients</Text><Text style={styles.shoppingSub}>{shopping.length ? `${shopping.filter((item) => !item.checked).length} left to pick up` : "Your list is ready for a recipe"}</Text></View><Ionicons name="basket-outline" size={22} color="#617a5d" /></View>
      {shopping.length ? shopping.map((item) => <View style={styles.shoppingRow} key={item.id}><Pressable style={[styles.shoppingCheck, item.checked && styles.shoppingCheckDone]} onPress={() => onToggle(item.id)}>{item.checked && <Ionicons name="checkmark" size={14} color="#fff" />}</Pressable><Text style={[styles.shoppingName, item.checked && styles.shoppingNameDone]}>{item.name}</Text><Pressable onPress={() => onRemove(item.id)} hitSlop={8}><Ionicons name="close" size={18} color="#a4a99f" /></Pressable></View>) : <View style={styles.shoppingEmpty}><View style={styles.emptyCircle}><Ionicons name="basket-outline" size={22} color="#71866b" /></View><Text style={styles.emptyTitle}>Nothing on the list yet</Text><Text style={styles.emptyCopy}>Open a recipe and add its ingredients here.</Text><Pressable style={styles.browseButton} onPress={onExplore}><Text style={styles.browseText}>Explore recipes</Text><Ionicons name="arrow-forward" size={15} color={forest} /></Pressable></View>}
    </View><View style={styles.pantryNote}><Ionicons name="sparkles-outline" size={18} color="#75896e" /><Text style={styles.pantryTitle}>Shop your pantry first.</Text><Text style={styles.pantryCopy}>Check off what you already have, then take the rest with you.</Text></View>
  </ScrollView>;
}

function RecipeDetail({ recipe, saved, onClose, onFavorite, onAdd }: { recipe: Recipe; saved: boolean; onClose: () => void; onFavorite: () => void; onAdd: () => void }) {
  const [checked, setChecked] = useState<string[]>([]);
  return <SafeAreaView style={styles.detailSafe} edges={["top", "bottom"]}><View style={styles.detailTop}><Pressable style={styles.detailClose} onPress={onClose}><Ionicons name="chevron-down" size={23} color={ink} /></Pressable><Text style={styles.detailTopText}>RECIPE</Text><Pressable style={styles.detailClose} onPress={onFavorite}><Ionicons name={saved ? "heart" : "heart-outline"} size={20} color={saved ? clay : ink} /></Pressable></View><ScrollView contentContainerStyle={styles.detailScroll}>
    <Image source={{ uri: recipe.imageUrl }} style={styles.detailImage} /><Text style={styles.detailCategory}>{recipe.category.toUpperCase()} · {recipe.difficulty.toUpperCase()}</Text><Text style={styles.detailTitle}>{recipe.title}</Text><Text style={styles.detailDescription}>{recipe.description}</Text>
    <View style={styles.detailFacts}><Text style={styles.factText}><Ionicons name="time-outline" size={15} color="#63805e" />  {totalMinutes(recipe)} min</Text><Text style={styles.factText}><Ionicons name="people-outline" size={15} color="#63805e" />  {recipe.servings} servings</Text><Text style={styles.factText}><Ionicons name="star" size={14} color="#b6813f" />  {recipe.rating.toFixed(1)}</Text></View>
    <View style={styles.detailSectionHead}><Text style={styles.detailSectionTitle}>Gather your ingredients</Text><Text style={styles.detailCount}>{recipe.ingredients.length} items</Text></View>
    {recipe.ingredients.map((ingredient) => { const done = checked.includes(ingredient); return <Pressable key={ingredient} onPress={() => setChecked((current) => done ? current.filter((item) => item !== ingredient) : [...current, ingredient])} style={styles.ingredientItem}><View style={[styles.ingredientBox, done && styles.ingredientBoxDone]}>{done && <Ionicons name="checkmark" size={13} color="#fff" />}</View><Text style={[styles.ingredientText, done && styles.ingredientDone]}>{ingredient}</Text></Pressable>; })}
    <Pressable style={styles.addToList} onPress={onAdd}><Ionicons name="basket-outline" size={18} color={forest} /><Text style={styles.addToListText}>Add ingredients to shopping list</Text></Pressable>
    <View style={[styles.detailSectionHead, { marginTop: 27 }]}><Text style={styles.detailSectionTitle}>Let’s make it</Text><Text style={styles.detailCount}>{recipe.steps.length} steps</Text></View>
    {recipe.steps.map((step, index) => <View key={`${index}-${step}`} style={styles.stepItem}><View style={styles.stepBubble}><Text style={styles.stepBubbleText}>{String(index + 1).padStart(2, "0")}</Text></View><Text style={styles.stepCopy}>{step}</Text></View>)}
  </ScrollView></SafeAreaView>;
}

function AddRecipe({ onClose, onSave }: { onClose: () => void; onSave: (recipe: Recipe) => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<RecipeCategory>("Dinner");
  const [minutes, setMinutes] = useState("30");
  const [ingredients, setIngredients] = useState("");
  const [steps, setSteps] = useState("");
  const save = () => {
    if (!title.trim() || !ingredients.trim() || !steps.trim()) return;
    const lines = (value: string) => value.split("\n").map((line) => line.trim()).filter(Boolean);
    onSave({ id: `my-recipe-${Date.now()}`, title: title.trim(), category, description: description.trim() || "A new favorite from your kitchen.", prepMinutes: Number(minutes) || 30, cookMinutes: 0, servings: 2, difficulty: "Easy", rating: 5, imageUrl: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1000&q=85", ingredients: lines(ingredients), steps: lines(steps), tags: ["My recipe"] });
  };
  return <SafeAreaView style={styles.addSafe} edges={["top", "bottom"]}><KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}><View style={styles.detailTop}><Pressable style={styles.detailClose} onPress={onClose}><Ionicons name="close" size={22} color={ink} /></Pressable><Text style={styles.detailTopText}>YOUR NOTEBOOK</Text><View style={{ width: 38 }} /></View><ScrollView contentContainerStyle={styles.addContent} keyboardShouldPersistTaps="handled"><Text style={styles.addEyebrow}>A NEW PAGE IN YOUR NOTEBOOK</Text><Text style={styles.addTitle}>Add a recipe<Text style={{ color: clay }}>.</Text></Text><Text style={styles.addSub}>Keep a favorite close, right where you need it.</Text>
    <Field label="Recipe name"><TextInput value={title} onChangeText={setTitle} placeholder="Sunday lemon cake" placeholderTextColor="#adb3a8" style={styles.input} /></Field>
    <Text style={styles.fieldLabel}>Category</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.addCategories}>{categories.map((item) => <Pressable key={item} onPress={() => setCategory(item)} style={[styles.addCategory, category === item && styles.addCategoryActive]}><Text style={[styles.addCategoryText, category === item && styles.addCategoryTextActive]}>{item}</Text></Pressable>)}</ScrollView>
    <Field label="A few words about it"><TextInput value={description} onChangeText={setDescription} placeholder="What makes this one special?" placeholderTextColor="#adb3a8" style={styles.input} /></Field>
    <Field label="Total time (minutes)"><TextInput value={minutes} onChangeText={setMinutes} keyboardType="number-pad" style={styles.input} /></Field>
    <Field label="Ingredients · one per line"><TextInput value={ingredients} onChangeText={setIngredients} multiline numberOfLines={4} textAlignVertical="top" placeholder={'2 cups flour\n1 lemon, zested\nA pinch of salt'} placeholderTextColor="#adb3a8" style={[styles.input, styles.textArea]} /></Field>
    <Field label="Method · one step per line"><TextInput value={steps} onChangeText={setSteps} multiline numberOfLines={4} textAlignVertical="top" placeholder={'Whisk together the dry ingredients.\nFold in the wet ingredients.\nBake until golden.'} placeholderTextColor="#adb3a8" style={[styles.input, styles.textArea]} /></Field>
    <Pressable style={[styles.saveRecipe, (!title.trim() || !ingredients.trim() || !steps.trim()) && { opacity: .5 }]} onPress={save}><Ionicons name="bookmark-outline" size={17} color="#fff" /><Text style={styles.saveRecipeText}>Save to my recipes</Text></Pressable><Text style={styles.localNote}>Saved only on this device.</Text>
  </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <View style={styles.field}><Text style={styles.fieldLabel}>{label}</Text>{children}</View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f7f6f1" },
  header: { height: 58, paddingHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fffefa", borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#e9eae3" },
  brand: { flexDirection: "row", alignItems: "center", gap: 8 },
  brandMark: { width: 32, height: 32, borderRadius: 11, borderBottomLeftRadius: 4, backgroundColor: forest, alignItems: "center", justifyContent: "center" },
  brandText: { color: ink, fontSize: 23, fontWeight: "700", letterSpacing: -1 },
  headerAdd: { width: 36, height: 36, borderRadius: 11, backgroundColor: forest, alignItems: "center", justifyContent: "center" },
  content: { paddingHorizontal: 19, paddingTop: 25, paddingBottom: 25 },
  eyebrow: { color: "#92998d", fontSize: 9, fontWeight: "700", letterSpacing: 1.5, marginBottom: 9 },
  headline: { color: ink, fontSize: 32, lineHeight: 38, fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" }), letterSpacing: -.5 },
  subhead: { marginTop: 8, marginBottom: 19, color: muted, fontSize: 11, lineHeight: 17 },
  feature: { height: 194, borderRadius: 13, overflow: "hidden", backgroundColor: "#3e5440", marginBottom: 27 },
  featureImage: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, width: "100%", height: "100%" },
  featureShade: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: "rgba(26, 42, 29, .65)" },
  featureContent: { padding: 17, flex: 1, justifyContent: "center" },
  featureEyebrow: { flexDirection: "row", alignItems: "center", gap: 6 },
  featureEyebrowText: { color: "#dce5cd", fontSize: 8, letterSpacing: 1.1, fontWeight: "700" },
  featureTitle: { marginTop: 11, color: "#fff", fontSize: 25, fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" }) },
  featureCopy: { marginTop: 5, marginBottom: 12, color: "#e1e8dc", fontSize: 9 },
  featureButton: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 6, backgroundColor: "#fffefa", paddingVertical: 8, paddingHorizontal: 10 },
  featureButtonText: { color: forest, fontSize: 9, fontWeight: "700" },
  sectionHeader: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 11 },
  sectionEyebrow: { color: "#949b90", fontSize: 8, letterSpacing: 1.2, fontWeight: "700", marginBottom: 4 },
  sectionTitle: { color: ink, fontSize: 21, fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" }) },
  recipeCount: { color: "#899085", fontSize: 9, paddingBottom: 2 },
  search: { height: 40, flexDirection: "row", alignItems: "center", gap: 9, borderWidth: 1, borderColor: "#e8e9e2", borderRadius: 8, backgroundColor: "#fffefa", paddingHorizontal: 11, marginBottom: 11 },
  searchInput: { flex: 1, fontSize: 11, color: ink, paddingVertical: 0 },
  categoryRow: { gap: 6, paddingBottom: 13 },
  categoryChip: { paddingVertical: 7, paddingHorizontal: 10, borderRadius: 7, backgroundColor: "transparent" },
  categoryChipActive: { backgroundColor: "#e7ede2" },
  categoryText: { color: "#818a7e", fontSize: 9 },
  categoryTextActive: { color: forest, fontWeight: "700" },
  recipeGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 10 },
  recipeCard: { width: "48.2%", overflow: "hidden", borderRadius: 10, borderWidth: 1, borderColor: "#eeeee7", backgroundColor: "#fffefa" },
  recipeImageWrap: { height: 118, overflow: "hidden", backgroundColor: "#e6e7dd" },
  recipeImage: { width: "100%", height: "100%" },
  recipePill: { position: "absolute", top: 7, left: 7, overflow: "hidden", borderRadius: 5, backgroundColor: "rgba(255,254,250,.93)", color: "#405441", paddingVertical: 4, paddingHorizontal: 6, fontSize: 7, fontWeight: "700" },
  favButton: { position: "absolute", top: 6, right: 6, width: 27, height: 27, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,254,250,.94)" },
  recipeInfo: { paddingHorizontal: 9, paddingTop: 9, paddingBottom: 10 },
  recipeTitle: { color: ink, fontSize: 12, fontWeight: "700", fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" }) },
  recipeDescription: { height: 25, marginTop: 5, color: "#858c81", fontSize: 8, lineHeight: 12 },
  recipeMeta: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 8 },
  recipeMetaText: { color: "#888f84", fontSize: 8 },
  recipeRating: { marginLeft: "auto", color: "#b6813f", fontSize: 8, fontWeight: "700" },
  empty: { alignItems: "center", paddingVertical: 40 },
  emptyTitle: { marginTop: 10, color: ink, fontSize: 17, fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" }) },
  emptyCopy: { marginTop: 5, color: muted, fontSize: 10 },
  tabBar: { height: 57, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "#e6e8df", flexDirection: "row", alignItems: "center", justifyContent: "space-around", backgroundColor: "#fffefa", paddingBottom: Platform.OS === "android" ? 3 : 0 },
  tab: { alignItems: "center", justifyContent: "center", gap: 3, width: "30%" },
  tabLabel: { color: "#9da399", fontSize: 8 },
  tabLabelActive: { color: forest, fontWeight: "700" },
  badge: { position: "absolute", top: -4, right: -10, minWidth: 14, height: 14, paddingHorizontal: 3, borderRadius: 8, borderWidth: 1, borderColor: "#fffefa", backgroundColor: clay, alignItems: "center", justifyContent: "center" },
  badgeText: { color: "white", fontSize: 7, fontWeight: "700" },
  shoppingContent: { paddingHorizontal: 19, paddingTop: 27, paddingBottom: 30 },
  shoppingPanel: { borderWidth: 1, borderColor: "#eeeee7", borderRadius: 12, padding: 16, backgroundColor: "#fffefa", marginTop: 12 },
  shoppingPanelHead: { minHeight: 44, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderBottomColor: "#edeee7", paddingBottom: 12, marginBottom: 3 },
  shoppingTitle: { color: ink, fontSize: 19, fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" }) },
  shoppingSub: { color: "#969c92", fontSize: 9, marginTop: 4 },
  shoppingRow: { minHeight: 45, flexDirection: "row", alignItems: "center", gap: 10, borderBottomWidth: 1, borderBottomColor: "#f0f0eb" },
  shoppingCheck: { width: 20, height: 20, borderRadius: 20, borderWidth: 1, borderColor: "#d6ddd1", alignItems: "center", justifyContent: "center" },
  shoppingCheckDone: { borderColor: "#6c8266", backgroundColor: "#6c8266" },
  shoppingName: { flex: 1, color: "#586358", fontSize: 10 },
  shoppingNameDone: { color: "#a2a89e", textDecorationLine: "line-through" },
  shoppingEmpty: { alignItems: "center", paddingVertical: 30 },
  emptyCircle: { width: 44, height: 44, borderRadius: 30, backgroundColor: "#e9eee4", alignItems: "center", justifyContent: "center" },
  browseButton: { flexDirection: "row", alignItems: "center", gap: 7, borderRadius: 7, borderWidth: 1, borderColor: "#dce4d8", backgroundColor: "#f4f6f1", paddingVertical: 8, paddingHorizontal: 11, marginTop: 14 },
  browseText: { color: forest, fontSize: 9, fontWeight: "700" },
  pantryNote: { marginTop: 14, padding: 15, borderRadius: 11, backgroundColor: "#e9eee4" },
  pantryTitle: { marginTop: 12, color: ink, fontSize: 16, fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" }) },
  pantryCopy: { marginTop: 5, color: "#758072", fontSize: 9, lineHeight: 14 },
  detailSafe: { flex: 1, backgroundColor: "#fffefa" },
  detailTop: { height: 47, paddingHorizontal: 16, alignItems: "center", justifyContent: "space-between", flexDirection: "row" },
  detailClose: { width: 38, height: 36, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: "#f3f4ef" },
  detailTopText: { color: "#899184", fontSize: 8, fontWeight: "700", letterSpacing: 1.5 },
  detailScroll: { paddingBottom: 35 },
  detailImage: { width: "100%", height: 215, backgroundColor: "#e5e7dc" },
  detailCategory: { marginTop: 18, marginHorizontal: 20, color: "#71856b", fontSize: 8, fontWeight: "700", letterSpacing: 1.3 },
  detailTitle: { marginTop: 7, marginHorizontal: 20, color: ink, fontSize: 30, fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" }) },
  detailDescription: { marginTop: 7, marginHorizontal: 20, color: muted, fontSize: 10, lineHeight: 16 },
  detailFacts: { flexDirection: "row", gap: 19, marginTop: 17, marginHorizontal: 20, paddingVertical: 13, borderTopWidth: 1, borderBottomWidth: 1, borderColor: "#eceee7" },
  factText: { color: "#647161", fontSize: 9 },
  detailSectionHead: { marginTop: 23, marginHorizontal: 20, marginBottom: 9, flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  detailSectionTitle: { color: ink, fontSize: 18, fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" }) },
  detailCount: { color: "#969c92", fontSize: 8 },
  ingredientItem: { minHeight: 39, flexDirection: "row", alignItems: "center", gap: 10, marginHorizontal: 20, borderBottomWidth: 1, borderBottomColor: "#f0f1eb" },
  ingredientBox: { width: 17, height: 17, borderRadius: 5, borderWidth: 1, borderColor: "#d9dfd4", alignItems: "center", justifyContent: "center" },
  ingredientBoxDone: { borderColor: "#6c8266", backgroundColor: "#6c8266" },
  ingredientText: { flex: 1, color: "#586357", fontSize: 10 },
  ingredientDone: { color: "#a4aa9f", textDecorationLine: "line-through" },
  addToList: { height: 40, marginTop: 13, marginHorizontal: 20, borderRadius: 7, borderWidth: 1, borderColor: "#dce4d8", backgroundColor: "#f0f4ec", flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8 },
  addToListText: { color: forest, fontSize: 10, fontWeight: "700" },
  stepItem: { flexDirection: "row", gap: 10, marginHorizontal: 20, marginTop: 12 },
  stepBubble: { width: 24, height: 24, borderRadius: 15, backgroundColor: "#eaf0e5", alignItems: "center", justifyContent: "center" },
  stepBubbleText: { color: "#5e7657", fontSize: 8, fontWeight: "700" },
  stepCopy: { flex: 1, marginTop: 2, color: "#667064", fontSize: 10, lineHeight: 16 },
  addSafe: { flex: 1, backgroundColor: "#fffefa" },
  addContent: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 30 },
  addEyebrow: { marginTop: 12, color: "#92998d", fontSize: 8, fontWeight: "700", letterSpacing: 1.4 },
  addTitle: { marginTop: 6, color: ink, fontSize: 29, fontFamily: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" }) },
  addSub: { marginTop: 5, marginBottom: 18, color: muted, fontSize: 10 },
  field: { marginBottom: 14 },
  fieldLabel: { marginBottom: 6, color: "#606c5e", fontSize: 9, fontWeight: "700" },
  input: { minHeight: 39, borderRadius: 7, borderWidth: 1, borderColor: "#e4e6dd", backgroundColor: "#fff", paddingHorizontal: 10, paddingVertical: 9, color: ink, fontSize: 10 },
  textArea: { minHeight: 92, lineHeight: 17 },
  addCategories: { gap: 6, paddingBottom: 13 },
  addCategory: { borderRadius: 7, borderWidth: 1, borderColor: "#e7e8e1", paddingHorizontal: 9, paddingVertical: 7 },
  addCategoryActive: { borderColor: "#d7e1d2", backgroundColor: "#e9eee4" },
  addCategoryText: { color: "#838a7f", fontSize: 8 },
  addCategoryTextActive: { color: forest, fontWeight: "700" },
  saveRecipe: { minHeight: 43, borderRadius: 8, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8, backgroundColor: forest, marginTop: 3 },
  saveRecipeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  localNote: { marginTop: 8, color: "#9a9f96", textAlign: "center", fontSize: 8 },
});

export default App;
