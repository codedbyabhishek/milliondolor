export type RecipeCategory = "Breakfast" | "Lunch" | "Dinner" | "Dessert" | "Snack";

export type Recipe = {
  id: string;
  title: string;
  category: RecipeCategory;
  description: string;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  difficulty: "Easy" | "Medium";
  rating: number;
  imageUrl: string;
  ingredients: string[];
  steps: string[];
  tags: string[];
};

export type ShoppingItem = {
  id: string;
  name: string;
  checked: boolean;
};

export const categories: RecipeCategory[] = ["Breakfast", "Lunch", "Dinner", "Dessert", "Snack"];

export const starterRecipes: Recipe[] = [
  {
    id: "lemon-ricotta-pancakes",
    title: "Lemon ricotta pancakes",
    category: "Breakfast",
    description: "Cloud-soft pancakes with bright lemon, creamy ricotta and a little maple.",
    prepMinutes: 10,
    cookMinutes: 12,
    servings: 4,
    difficulty: "Easy",
    rating: 4.9,
    imageUrl: "https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=1000&q=85",
    ingredients: ["1 cup all-purpose flour", "2 tbsp sugar", "1 tsp baking powder", "¾ cup milk", "½ cup ricotta", "1 egg", "1 lemon, zested", "Maple syrup, to serve"],
    steps: ["Whisk flour, sugar and baking powder in a large bowl.", "In another bowl, whisk milk, ricotta, egg and lemon zest until mostly smooth.", "Fold wet ingredients into dry ingredients just until combined.", "Cook small scoops on a buttered skillet over medium heat until golden on both sides.", "Serve warm with maple syrup and extra lemon zest."],
    tags: ["Bright", "Weekend"],
  },
  {
    id: "crispy-chickpea-bowls",
    title: "Crispy chickpea bowls",
    category: "Lunch",
    description: "Golden spiced chickpeas, crunchy greens and a cool tahini drizzle.",
    prepMinutes: 15,
    cookMinutes: 20,
    servings: 2,
    difficulty: "Easy",
    rating: 4.8,
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1000&q=85",
    ingredients: ["1 can chickpeas, drained", "1 tsp smoked paprika", "½ tsp cumin", "2 cups cooked quinoa", "1 cucumber, chopped", "1 cup cherry tomatoes", "2 tbsp tahini", "1 lemon"],
    steps: ["Pat chickpeas dry and toss with olive oil, paprika, cumin, salt and pepper.", "Roast at 425°F (220°C) for 18–20 minutes until crisp.", "Whisk tahini with lemon juice and a splash of water until pourable.", "Build bowls with quinoa, vegetables and chickpeas, then finish with tahini sauce."],
    tags: ["Plant-based", "Meal prep"],
  },
  {
    id: "creamy-lemon-orzo",
    title: "Creamy lemon orzo",
    category: "Dinner",
    description: "A one-pan, silky orzo with parmesan, spinach and a squeeze of lemon.",
    prepMinutes: 8,
    cookMinutes: 20,
    servings: 4,
    difficulty: "Easy",
    rating: 4.9,
    imageUrl: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1000&q=85",
    ingredients: ["1 tbsp olive oil", "2 cloves garlic, minced", "1½ cups orzo", "3 cups vegetable broth", "½ cup heavy cream", "2 cups baby spinach", "½ cup grated parmesan", "1 lemon, zested and juiced"],
    steps: ["Warm olive oil in a deep skillet. Add garlic and stir for 30 seconds.", "Add orzo and broth. Simmer, stirring often, until the orzo is tender and most liquid is absorbed.", "Stir in cream, spinach and parmesan until silky.", "Finish with lemon zest, lemon juice and plenty of black pepper."],
    tags: ["One pan", "Comfort"],
  },
  {
    id: "miso-butter-salmon",
    title: "Miso butter salmon",
    category: "Dinner",
    description: "A savory-sweet glaze makes this weeknight salmon feel like a treat.",
    prepMinutes: 10,
    cookMinutes: 14,
    servings: 2,
    difficulty: "Easy",
    rating: 5.0,
    imageUrl: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1000&q=85",
    ingredients: ["2 salmon fillets", "1 tbsp white miso", "1 tbsp softened butter", "1 tbsp honey", "1 tsp soy sauce", "1 tsp rice vinegar", "2 scallions, thinly sliced", "Steamed rice, to serve"],
    steps: ["Heat oven to 425°F (220°C) and line a small sheet pan.", "Mix miso, butter, honey, soy sauce and rice vinegar into a smooth paste.", "Pat salmon dry, spread the miso butter over the top and roast for 10–14 minutes.", "Serve over rice with scallions and any pan juices."],
    tags: ["High protein", "Weeknight"],
  },
  {
    id: "green-goddess-salad",
    title: "Green goddess chopped salad",
    category: "Lunch",
    description: "All the crunch: little gems, cucumber, avocado and a herby yogurt dressing.",
    prepMinutes: 20,
    cookMinutes: 0,
    servings: 3,
    difficulty: "Easy",
    rating: 4.7,
    imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=85",
    ingredients: ["2 heads little gem lettuce", "1 cucumber", "1 ripe avocado", "½ cup frozen peas, thawed", "½ cup Greek yogurt", "½ cup mixed soft herbs", "1 lemon", "2 tbsp olive oil"],
    steps: ["Finely chop the lettuce, cucumber and avocado and add to a big bowl with peas.", "Blend or finely chop yogurt, herbs, lemon juice, olive oil and a pinch of salt.", "Toss the salad with just enough dressing to coat. Serve the rest alongside."],
    tags: ["Fresh", "No cook"],
  },
  {
    id: "roasted-tomato-soup",
    title: "Roasted tomato soup",
    category: "Lunch",
    description: "Slow-roasted tomatoes blended into a cozy, savory bowl.",
    prepMinutes: 10,
    cookMinutes: 35,
    servings: 4,
    difficulty: "Easy",
    rating: 4.8,
    imageUrl: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=85",
    ingredients: ["2 lb ripe tomatoes", "1 red onion, quartered", "4 cloves garlic", "2 tbsp olive oil", "2 cups vegetable broth", "¼ cup cream", "A handful of basil", "Crusty bread, to serve"],
    steps: ["Heat oven to 425°F (220°C). Put tomatoes, onion and garlic on a sheet pan.", "Toss with olive oil, salt and pepper, then roast until soft and caramelized.", "Blend the vegetables with broth until smooth, then warm in a pot.", "Stir in cream and torn basil. Serve with crusty bread."],
    tags: ["Cozy", "Batch cook"],
  },
  {
    id: "brown-butter-cookies",
    title: "Brown butter cookies",
    category: "Dessert",
    description: "Chewy middles, crisp edges and puddles of dark chocolate.",
    prepMinutes: 15,
    cookMinutes: 12,
    servings: 12,
    difficulty: "Medium",
    rating: 5.0,
    imageUrl: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=1000&q=85",
    ingredients: ["½ cup unsalted butter", "¾ cup brown sugar", "1 egg", "1 tsp vanilla", "1¼ cups all-purpose flour", "½ tsp baking soda", "¾ cup chopped dark chocolate", "Flaky salt"],
    steps: ["Brown butter in a small pan until nutty and amber, then cool for 10 minutes.", "Whisk butter with brown sugar, egg and vanilla until glossy.", "Fold in flour and baking soda, then chocolate. Chill the dough for 20 minutes.", "Scoop onto a lined tray and bake at 350°F (175°C) for 10–12 minutes. Finish with flaky salt."],
    tags: ["Baking", "Crowd pleaser"],
  },
  {
    id: "sunday-shakshuka",
    title: "Sunday shakshuka",
    category: "Breakfast",
    description: "Eggs nestled in a warmly spiced tomato and pepper sauce.",
    prepMinutes: 12,
    cookMinutes: 25,
    servings: 3,
    difficulty: "Medium",
    rating: 4.9,
    imageUrl: "https://images.unsplash.com/photo-1590412200988-a436970781fa?auto=format&fit=crop&w=1000&q=85",
    ingredients: ["1 tbsp olive oil", "1 red bell pepper, sliced", "1 small onion, diced", "2 cloves garlic", "1 tsp cumin", "1 can crushed tomatoes", "4 eggs", "Fresh parsley and bread"],
    steps: ["Cook pepper and onion in olive oil until soft, then add garlic and cumin.", "Stir in crushed tomatoes and simmer until thick, about 12 minutes.", "Make little wells in the sauce and crack in the eggs.", "Cover and cook until whites are set. Finish with parsley and serve with bread."],
    tags: ["Slow morning", "Vegetarian"],
  },
];

export const totalMinutes = (recipe: Recipe) => recipe.prepMinutes + recipe.cookMinutes;
