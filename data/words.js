/**
 * English Word Database, Quotes & Content Library for Rupesh Ishi Typing
 * Free, offline, comprehensive dictionary with 1,000+ everyday words,
 * themed word packs, 160+ categorized quotes, and topic collections.
 */

const COMMON_WORDS = ["the", "be", "to", "of", "and", "a", "in", "that", "have", "it", "for", "not", "on", "with", "he", "as", "you", "do", "at", "this", "but", "his", "by", "from", "they", "we", "say", "her", "she", "or", "an", "will", "my", "one", "all", "would", "there", "their", "what", "so", "up", "out", "if", "about", "who", "get", "which", "go", "me", "when", "make", "can", "like", "time", "no", "just", "him", "know", "take", "people", "into", "year", "your", "good", "some", "could", "them", "see", "other", "than", "then", "now", "look", "only", "come", "its", "over", "think", "also", "back", "after", "use", "two", "how", "our", "work", "first", "well", "way", "even", "new", "want", "because", "any", "these", "give", "day", "most", "us", "is", "water", "long", "very", "words", "called", "where", "call", "oil", "find", "down", "did", "made", "may", "part", "write", "world", "number", "been", "sound", "little", "place", "live", "thing", "name", "sentence", "man", "great", "help", "through", "much", "before", "line", "right", "too", "mean", "old", "same", "tell", "boy", "follow", "came", "show", "around", "farm", "three", "small", "set", "put", "end", "does", "another", "large", "must", "big", "such", "turn", "here", "why", "ask", "went", "men", "read", "need", "land", "different", "home", "move", "try", "kind", "hand", "picture", "again", "change", "off", "play", "spell", "air", "away", "house", "point", "page", "letter", "mother", "answer", "found", "study", "still", "learn", "should", "America", "high", "every", "near", "add", "food", "between", "own", "below", "country", "plant", "last", "school", "father", "keep", "tree", "never", "start", "city", "earth", "eyes", "light", "thought", "head", "under", "story", "saw", "left", "few", "while", "along", "might", "close", "something", "seem", "next", "hard", "open", "example", "begin", "life", "always", "those", "both", "paper", "together", "got", "group", "often", "run", "important", "until", "children", "side", "feet", "car", "mile", "night", "walk", "white", "sea", "began", "grow", "took", "river", "four", "carry", "state", "once", "book", "hear", "stop", "without", "second", "late", "miss", "idea", "enough", "eat", "face", "watch", "far", "Indian", "real", "almost", "let", "above", "girl", "sometimes", "mountain", "cut", "young", "talk", "soon", "list", "song", "being", "leave", "family", "it's", "body", "music", "color", "stand", "sun", "questions", "fish", "area", "mark", "dog", "horse", "birds", "problem", "complete", "room", "knew", "since", "ever", "piece", "told", "usually", "didn't", "friends", "easy", "heard", "order", "red", "door", "sure", "become", "top", "ship", "across", "today", "during", "short", "better", "best", "however", "low", "hours", "black", "products", "happened", "whole", "measure", "remember", "early", "waves", "reached", "listen", "wind", "rock", "space", "covered", "fast", "several", "hold", "himself", "toward", "five", "step", "morning", "passed", "vowel", "true", "hundred", "against", "pattern", "numeral", "table", "north", "slowly", "money", "map", "busy", "pulled", "draw", "voice", "seen", "cold", "cried", "plan", "notice", "south", "sing", "war", "ground", "fall", "king", "town", "unit", "figure", "certain", "field", "travel", "wood", "fire", "upon", "done", "English", "road", "halt", "ten", "fly", "gave", "box", "finally", "wait", "correct", "oh", "quickly", "person", "became", "shown", "minutes", "strong", "verb", "stars", "front", "feel", "fact", "inches", "street", "decided", "contain", "course", "surface", "produce", "building", "ocean", "class", "note", "nothing", "rest", "carefully", "scientists", "inside", "wheels", "stay", "green", "known", "island", "week", "less", "machine", "base", "ago", "stood", "plane", "system", "behind", "ran", "round", "boat", "possible", "force", "brought", "understand", "warm", "common", "bring", "explain", "dry", "though", "language", "shape", "deep", "thousands", "yes", "clear", "equation", "yet", "government", "filled", "heat", "full", "hot", "check", "object", "am", "rule", "among", "noun", "power", "cannot", "able", "six", "size", "dark", "ball", "material", "special", "heavy", "fine", "pair", "circle", "include", "built", "simple", "are", "more", "was", "has", "search", "free", "information", "site", "news", "contact", "business", "web", "pm", "view", "online", "were", "services", "click", "service", "price", "date", "had", "email", "health", "re", "used", "buy", "data", "product", "post", "policy", "please", "available", "copyright", "support", "message", "software", "jan", "video", "info", "rights", "public", "books", "each", "links", "review", "years", "privacy", "items", "company", "many", "user", "said", "de", "general", "research", "university", "january", "mail", "reviews", "program", "games", "days", "management", "united", "hotel", "item", "center", "ebay", "store", "comments", "development", "report", "member", "details", "terms", "hotels", "send", "type", "local", "using", "results", "office", "education", "national", "design", "posted", "internet", "address", "community", "within", "states", "phone", "dvd", "shipping", "reserved", "subject", "forum", "based", "code", "prices", "website", "index", "women", "sign", "file", "link", "technology", "case", "project", "pages", "uk", "version", "section", "sports", "related", "security", "county", "american", "photo", "game", "members", "care", "network", "computer", "systems", "total", "following", "download", "per", "access", "resources", "current", "posts", "media", "law", "control", "history", "pictures", "art", "personal", "including", "guide", "shop", "directory", "board", "location", "text", "rating", "rate", "usa", "return", "students", "shopping", "account", "times", "sites", "level", "digital", "profile", "previous", "form", "events", "love", "john", "main", "image", "department", "title", "description", "non", "insurance", "shall", "property", "cd", "quality", "listing", "content", "private", "visit", "save", "tools", "reply", "customer", "december", "compare", "movies", "college", "value", "article", "york", "card", "jobs", "provide", "source", "author", "press", "sale", "print", "job", "canada", "process", "teen", "stock", "training", "credit", "join", "science", "categories", "advanced", "west", "sales", "team", "estate", "conditions", "select", "windows", "photos", "gay", "thread", "category", "gallery", "register", "june", "october", "november", "market", "library", "really", "action", "series", "model", "features", "industry", "human", "provided", "tv", "required", "accessories", "cost", "movie", "forums", "march", "la", "september", "july", "yahoo", "going", "medical", "test", "friend", "dec", "server", "pc", "application", "cart", "staff", "articles", "san", "feedback", "looking", "issues", "april", "users", "topic", "comment", "financial", "things", "working", "standard", "tax", "mobile", "blog", "party", "payment", "equipment", "login", "student", "programs", "offers", "legal", "recent", "park", "stores", "act", "memory", "performance", "social", "august", "quote", "sell", "options", "experience", "rates", "create", "key", "east", "single", "ii", "age", "activities", "club", "girls", "additional", "password", "latest", "gift", "question", "changes", "ca", "texas", "oct", "pay", "poker", "status", "browse", "issue", "range", "seller", "court", "february", "result", "audio", "nov", "offer", "blue", "groups", "al", "given", "files", "event", "release", "analysis", "request", "fax", "china", "making", "needs", "professional", "month", "major", "star", "areas", "future", "committee", "cards", "problems", "london", "washington", "meeting", "rss", "interest", "id", "child", "enter", "california", "share", "similar", "garden", "schools", "million", "added", "reference", "companies", "listed", "baby", "learning", "energy", "delivery", "net", "popular", "term", "film", "stories", "computers", "journal", "reports", "co", "welcome", "central", "images", "president", "original", "radio", "cell", "self", "council", "includes", "track", "australia", "discussion", "archive", "others", "agreement", "format", "least", "society", "months", "log", "safety", "faq", "trade", "edition", "cars", "messages", "marketing", "further", "updated", "association", "having", "provides", "david", "fun", "already", "studies", "drive", "specific", "gold", "feb", "living", "sep", "collection", "arts", "lot", "display", "limited", "powered", "solutions", "means", "director", "daily", "beach", "past", "natural", "whether", "due", "et", "electronics", "period", "planning", "database", "says", "official", "weather", "mar", "average", "technical", "window", "france", "pro", "region", "record", "direct", "microsoft", "conference", "environment", "records", "st", "district", "calendar", "costs", "style", "url", "statement", "update", "parts", "aug", "downloads", "miles", "resource", "present", "applications", "either", "document", "word", "works", "bill", "apr", "written", "federal", "hosting", "rules", "final", "adult", "tickets", "centre", "requirements", "via", "cheap", "kids", "finance", "else", "third", "gifts", "europe", "reading", "topics", "bad", "individual", "tips", "plus", "auto", "cover", "edit", "videos", "percent", "function", "getting", "global", "tech", "meet", "economic", "en", "player", "projects", "lyrics", "subscribe", "submit", "germany", "amount", "included", "bank", "risk", "thanks", "everything", "deals", "various", "linux", "jul", "production", "commercial", "james", "weight", "heart", "advertising", "received", "choose", "treatment", "newsletter", "archives", "points", "knowledge", "magazine", "error", "camera", "jun", "currently", "construction", "toys", "registered", "golf", "receive", "domain", "methods", "chapter", "makes", "protection", "policies", "loan", "wide", "beauty", "manager", "india", "position", "taken", "sort", "listings", "models", "michael", "half", "cases", "engineering", "florida", "quick", "none", "wireless", "license", "paul", "friday", "lake", "annual", "published", "later", "basic", "sony", "shows", "corporate", "google", "church", "method", "purchase", "customers", "active", "response", "practice", "hardware", "materials", "holiday", "chat", "designed", "death", "writing", "speed", "html", "countries", "loss", "brand", "discount", "higher", "effects", "created", "standards", "bit", "yellow", "political", "increase", "advertise", "kingdom", "stuff", "french", "storage", "japan", "doing", "loans", "shoes", "entry", "nature", "orders", "availability", "africa", "summary", "growth", "notes", "agency", "monday", "european", "activity", "copy", "although", "drug", "pics", "western", "income", "cash", "employment", "overall", "bay", "commission", "ad", "package", "contents", "players", "engine", "port", "album", "regional", "supplies", "started", "bar", "institute", "views", "plans", "double", "build", "screen", "exchange", "types", "sponsored", "lines", "electronic", "continue", "benefits", "needed", "season", "apply", "someone", "held", "ny", "anything", "printer", "condition", "effective", "believe", "organization", "effect", "asked", "eur", "mind", "sunday", "selection", "casino", "pdf", "lost", "tour", "menu", "volume", "cross", "anyone", "mortgage", "hope", "silver", "corporation", "wish", "solution", "mature", "role", "rather", "weeks", "addition", "supply", "usr", "executive", "running", "lower", "necessary", "union", "jewelry", "according", "dc", "clothing", "mon", "com", "particular", "names", "robert", "homepage", "hour", "gas", "skills", "bush", "islands", "advice", "career", "military", "rental", "decision", "british", "teens", "pre", "huge", "sat", "woman", "facilities", "zip", "bid", "sellers", "middle", "cable", "taking", "values", "division", "coming", "tuesday", "lesbian", "appropriate", "logo", "length", "actually", "nice", "score", "statistics", "client", "ok", "returns", "capital", "sample", "investment", "sent", "saturday", "christmas", "england", "culture", "band", "flash", "ms", "lead", "george", "choice", "starting", "registration", "fri", "thursday", "courses", "consumer", "hi", "airport", "foreign", "artist", "outside", "furniture", "levels", "channel", "mode", "phones", "ideas", "wednesday", "structure", "fund", "summer", "allow", "degree", "contract", "button", "releases", "wed", "homes", "super", "male", "matter", "custom", "virginia", "located", "multiple", "asian", "distribution", "editor", "inn", "industrial", "cause", "potential", "cnet", "ltd", "los", "hp", "focus", "featured", "rooms", "female", "responsible", "inc", "win", "associated", "thomas", "primary", "cancer", "numbers", "reason", "tool", "browser", "spring", "foundation", "eg", "friendly", "schedule", "documents", "purpose", "feature", "bed", "comes", "police", "everyone", "independent", "ip", "approach", "cameras", "brown", "physical", "operating", "hill", "maps", "medicine", "deal", "ratings", "chicago", "forms", "glass", "happy", "tue", "smith", "wanted", "developed", "thank", "safe", "unique", "survey", "prior", "telephone", "sport", "ready", "feed", "animal", "sources", "mexico", "population", "pa", "regular", "secure", "navigation", "operations", "therefore", "simply", "evidence", "station", "christian", "paypal", "favorite", "option", "master", "valley", "recently", "probably", "thu", "rentals", "publications", "blood", "worldwide", "improve", "connection", "publisher", "hall", "larger", "anti", "networks", "parents", "nokia", "impact", "transfer", "introduction", "kitchen", "tel", "carolina", "wedding", "properties", "hospital", "overview", "owners", "disease", "tx", "excellent", "paid", "italy", "perfect", "hair", "opportunity", "kit", "classic", "basis", "command", "cities", "william", "express", "award", "distance", "peter", "assessment", "ensure", "thus", "wall", "ie", "involved", "el", "extra", "especially", "interface", "partners", "budget", "rated", "guides", "success", "maximum", "ma", "operation", "existing", "quite"];

const TECH_WORDS = ["algorithm", "api", "array", "async", "await", "backend", "bandwidth", "binary", "boolean", "bootstrap", "branch", "browser", "buffer", "cache", "callback", "class", "client", "closure", "cloud", "cluster", "compiler", "component", "concurrency", "container", "cookie", "commit", "crypto", "database", "debug", "dependency", "deploy", "devops", "docker", "endpoint", "engine", "enum", "event", "exception", "expression", "fetch", "fiber", "firewall", "framework", "function", "gateway", "generic", "git", "graphql", "hash", "hook", "http", "index", "inheritance", "instance", "interface", "iterator", "javascript", "json", "kernel", "kubernetes", "lambda", "latency", "library", "lint", "linux", "localhost", "loop", "memory", "merge", "method", "microservice", "module", "monorepo", "mutation", "namespace", "network", "node", "npm", "object", "observable", "operator", "package", "parameter", "parser", "payload", "pipeline", "pixel", "pointer", "polyfill", "promise", "protocol", "proxy", "python", "query", "queue", "react", "recursion", "refactor", "regex", "render", "repository", "request", "response", "runtime", "sandbox", "schema", "scope", "script", "server", "session", "socket", "source", "stack", "state", "stream", "string", "struct", "syntax", "system", "template", "terminal", "thread", "token", "transpile", "tuple", "typescript", "variable", "vector", "version", "virtual", "webpack", "websocket", "worker", "yaml"];

const SCIENCE_WORDS = ["acceleration", "acid", "alloy", "amphibian", "anatomy", "asteroid", "atmosphere", "atom", "bacteria", "biodiversity", "biology", "botany", "carbon", "cell", "chemical", "chromosome", "climate", "comet", "compound", "conservation", "constellation", "copper", "crust", "cytoplasm", "decimal", "density", "digestion", "dinosaur", "ecology", "ecosystem", "electricity", "electron", "element", "embryo", "energy", "enzyme", "equator", "erosion", "evolution", "extinct", "fossil", "friction", "galaxy", "gene", "geology", "gravity", "habitat", "hemisphere", "herbivore", "hydrogen", "immune", "inertia", "insect", "isotope", "lava", "light", "liquid", "magnet", "mammal", "mass", "matter", "mercury", "meteor", "microscope", "mineral", "molecule", "momentum", "mutation", "nebula", "neuron", "nitrogen", "nucleus", "nutrient", "orbit", "organism", "oxygen", "ozone", "parasite", "particle", "pendulum", "photosynthesis", "physics", "planet", "plasma", "pollen", "pollution", "predator", "prey", "proton", "radiation", "reaction", "reptile", "respiration", "satellite", "sediment", "solar", "species", "spectrum", "tectonic", "temperature", "tissue", "tornado", "toxin", "volcano", "weather", "xylem", "zoology", "quantum"];

const ADVANCED_WORDS = ["aberration", "acquiesce", "alacrity", "anachronistic", "antediluvian", "apocryphal", "approbation", "arcane", "archetype", "ascetic", "assiduous", "beguile", "blandishment", "cacophony", "cajole", "callous", "camaraderie", "candor", "capricious", "catharsis", "circumlocution", "clairvoyant", "clandestine", "cogent", "commensurate", "compunction", "concomitant", "conflagration", "congruity", "connive", "connoisseur", "conundrum", "corpulence", "corroborate", "credulity", "cursory", "dearth", "debacle", "decorum", "deference", "demagogue", "depravity", "deride", "derivative", "desiccated", "despot", "diaphanous", "didactic", "diffident", "dilatory", "disaffected", "discursive", "disparate", "dissemble", "dissonance", "ebullient", "eclectic", "efficacious", "effrontery", "egregious", "elegy", "emollient", "empirical", "emulate", "enervate", "enfranchise", "engender", "ephemeral", "epistolary", "equanimity", "equivocal", "espouse", "evanescent", "evince", "exacerbate", "exculpate", "execrable", "exemplary", "exigent", "exonerate", "expedient", "expiate", "expunge", "extol", "extraneous", "fastidious", "fatuous", "felicitous", "fervid", "flagrant", "florid", "fractious", "garrulous", "grandiloquent", "gratuitous", "hapless", "harangue", "hegemony", "iconoclast", "idiosyncratic", "ignominious", "impassive", "imperious", "impertinent", "impervious", "impetuous", "impinge", "implacable", "impudent", "inchoate", "incontrovertible", "indefatigable", "ineffable", "inexorable", "ingenuous", "inimical", "iniquity", "insidious", "intransigent", "inure", "invective", "inveterate", "jubilant", "juxtaposition", "laconic", "languid", "largesse", "latent", "legerdemain", "licentious", "limpid", "maelstrom", "magnanimous", "malediction", "malevolent", "manifold", "maverick", "mendacious", "mercurial", "modicum", "multifarious", "myriad", "nadir", "nascent", "nefarious", "neophyte", "noisome", "obdurate", "obfuscate", "oblique", "obsequious", "obstinate", "officious", "onerous", "ostracism", "palliate", "panacea", "paradigm", "paragon", "pariah", "parsimony", "pathos", "paucity", "pejorative", "pellucid", "penchant", "penurious", "perfidious", "perfunctory", "pernicious", "perspicacity", "pertinacious", "pervade", "petulance", "platitude", "plethora", "polemic", "portent", "precocious", "predilection", "presage", "probity", "proclivity", "profligate", "promulgate", "prosaic", "proscribe", "protean", "prurient", "puerile", "pugnacious", "pulchritude", "punctilious", "quagmire", "querulous", "quixotic", "rancor", "rebuff", "recalcitrant", "rectitude", "redoubtable", "replete", "reprobate", "repudiate", "rescind", "restive", "ribald", "rife", "ruse", "sacrosanct", "sagacity", "salient", "sanctimonious", "sanguine", "scurrilous", "serendipity", "servile", "solicitous", "solipsism", "spurious", "staid", "stolid", "subjugate", "supercilious", "surfeit", "surreptitious", "sycophant", "tacit", "taciturn", "tantamount", "temerity", "tenuous", "timorous", "torpid", "tractable", "transient", "trenchant", "truculent", "turgid", "ubiquitous", "umbrage", "unctuous", "undulate", "upbraid", "usurp", "vacillate", "variegated", "venerate", "veracity", "verdurous", "vexation", "vicarious", "vilify", "vindicate", "virulent", "vitriolic", "vocation", "vociferous", "wanton", "winsome", "wizened", "xenophobia", "yoke", "zephyr", "abstemious", "acumen", "adroit", "affable", "alleviate", "ambivalent", "ameliorate", "anomaly", "antithesis", "aphorism", "apathy", "arduous", "articulate", "astute", "audacious", "austere", "benevolent", "brevity", "candid", "capitulate", "catalyst", "caustic", "censure", "chicanery", "circuitous", "coalesce", "cognizant", "complacent", "conciliatory", "condone", "confound", "conscientious", "constrain", "contentious", "contrite", "copious", "covert", "credible", "culpable", "cumbersome", "debilitate", "decipher", "delineate", "denounce", "depict", "deprecate", "derision", "desultory", "deterrent", "detrimental", "devious", "dichotomy", "digress", "diligent", "discern", "disparage", "disseminate", "dissent", "docile", "dogmatic", "dubious", "duplicity", "edify", "elicit", "eloquent", "elucidate", "emaciated", "embellish", "eminent", "enigma", "enmity", "equivocate", "erudite", "esoteric", "eulogy", "euphemism", "exalt", "exasperate", "exhort", "exigency", "exuberant", "facilitate", "fallacious", "fervent", "fickle", "flippant", "foment", "forbearance", "fortuitous", "frugal", "futile", "germane", "gregarious", "hackneyed", "hedonist", "heresy", "hyperbole", "idiosyncrasy", "immutable", "impartial", "impasse", "impeccable", "impecunious", "inane", "incisive", "incongruous", "inconsequential", "incorrigible", "indict", "indigenous", "indigent", "indolent", "inept", "inertia", "ingenious", "inherent", "innocuous", "insatiable", "inscrutable", "insolent", "insular", "intangible", "integral", "intrepid", "inundate", "inveigle", "irascible", "itinerant", "jocular", "judicious", "lament", "laudable", "lethargic", "levity", "lucid", "lugubrious", "malady", "malleable", "mercenary", "meticulous", "mitigate", "mollify", "morose", "mundane", "munificent", "myopic", "nebulous", "nonchalant", "notorious", "novice", "nuance", "obviate", "opulent", "ossify", "ostentatious", "parsimonious", "penury", "peremptory", "perpetuate", "perspicacious", "petulant", "philanthropic", "phlegmatic", "pinnacle", "pious", "pithy", "placate", "placid", "poignant", "ponderous", "pragmatic", "precarious", "precedent", "preclude", "precursor", "preeminent", "preposterous", "prescient", "prevaricate", "pristine", "prodigal", "prodigious", "profuse", "prolific", "propensity", "propitious", "protracted", "provident", "proxy", "prudent", "pundit", "quandary", "quiescent", "rapacious", "rarefied", "recluse", "recondite", "refractory", "relegate", "relinquish", "remiss", "remonstrate", "repast", "reprehensible", "reproach", "resilient", "resolute", "respite", "reticent", "reverent", "rhetoric", "robust", "rudimentary", "sagacious", "sardonic", "satiate", "satire", "savor", "scrupulous", "sedulous", "sequester", "skeptic", "sobriety", "soliloquy", "somnolent", "soporific", "spartan", "squalid", "stagnant", "stalwart", "stentorian", "stigmatize", "stringent", "stultify", "stupefy", "sublime", "substantiate", "subversive", "succinct", "succumb", "sullen", "sumptuous", "superfluous", "supine", "supplant", "surmise", "tactile", "tangential", "tautology", "temperate", "tenacious", "tepid", "terse", "tirade", "tortuous", "travesty", "trepidation", "truncate", "turmoil", "ulterior", "unassailable", "uncouth", "unequivocal", "unfeigned", "untenable", "untoward", "urbane", "vacuous", "vanguard", "vapid", "vaunted", "vehement", "venal", "venerable", "veracious", "verbose", "verisimilitude", "vestige", "vex", "vicissitude", "vindictive", "viscous", "vituperate", "vivacious", "volatile", "voracious", "vouchsafe", "waive", "wary", "wheedle", "wistful", "zealous", "zenith"];

const QUOTE_TOPICS = {
  "tech": [
    {
      "text": "Programs must be written for people to read, and only incidentally for machines to execute.",
      "author": "Harold Abelson",
      "topics": [
        "programming",
        "tech"
      ]
    },
    {
      "text": "Software is a great combination of artistry and engineering.",
      "author": "Bill Gates",
      "topics": [
        "programming",
        "tech"
      ]
    },
    {
      "text": "The computer was born to solve problems that did not exist before.",
      "author": "Bill Gates",
      "topics": [
        "programming",
        "tech"
      ]
    },
    {
      "text": "The real question is not whether machines think but whether men do.",
      "author": "B. F. Skinner",
      "topics": [
        "tech",
        "philosophy"
      ]
    },
    {
      "text": "Technology is best when it brings people together.",
      "author": "Matt Mullenweg",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "Any sufficiently advanced technology is indistinguishable from magic.",
      "author": "Arthur C. Clarke",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "The science of today is the technology of tomorrow.",
      "author": "Edward Teller",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "AI is likely to be either the best or worst thing to happen to humanity.",
      "author": "Stephen Hawking",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "Machines take me by surprise with great frequency.",
      "author": "Alan Turing",
      "topics": [
        "tech",
        "programming"
      ]
    },
    {
      "text": "The most profound technologies are those that disappear. They weave themselves into the fabric of everyday life until they are indistinguishable from it.",
      "author": "Mark Weiser",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "We are changing the world with technology.",
      "author": "Bill Gates",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "The internet is becoming the town square for the global village of tomorrow.",
      "author": "Bill Gates",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "Innovation distinguishes between a leader and a follower.",
      "author": "Steve Jobs",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "Design is not just what it looks like and feels like. Design is how it works.",
      "author": "Steve Jobs",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "People who are crazy enough to think they can change the world are the ones who do.",
      "author": "Steve Jobs",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "The advance of technology is based on making it fit in so that you do not really even notice it, so it is part of everyday life.",
      "author": "Bill Gates",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "Computers are incredibly fast, accurate, and stupid; humans are incredibly slow, inaccurate, and brilliant; together they are powerful beyond imagination.",
      "author": "Albert Einstein",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "The digital revolution is far more significant than the invention of writing or even of printing.",
      "author": "Douglas Engelbart",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "The best way to predict the future is to invent it.",
      "author": "Alan Kay",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "Artificial intelligence is the new electricity.",
      "author": "Andrew Ng",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "Our intelligence is what makes us human, and AI is an extension of that quality.",
      "author": "Yann LeCun",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "The key to artificial intelligence has always been the representation.",
      "author": "Jeff Hawkins",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "The digital age demands not only new tools but also new ways of thinking and learning together.",
      "author": "Global Tech Insights",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "Data is the new oil, but like oil it must be refined with care before it powers anything valuable.",
      "author": "Anonymous",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "Automation does not replace people; it frees them for more meaningful work.",
      "author": "Anonymous",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "The future of AI is not about replacing humans; it is about amplifying human potential.",
      "author": "Anonymous",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "Every great technology begins as a strange idea that almost everyone dismissed.",
      "author": "Anonymous Inventor",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "Technology continues to reshape the way people work, learn, and collaborate across borders, languages, and time zones.",
      "author": "Global Tech Insights",
      "topics": [
        "tech"
      ]
    },
    {
      "text": "We choose to go to the moon in this decade and do the other things, not because they are easy, but because they are hard, because that goal will serve to organize and measure the best of our energies and skills, because that challenge is one that we are willing to accept.",
      "author": "John F. Kennedy",
      "topics": [
        "success",
        "tech"
      ]
    },
    {
      "text": "Great software is not built in a single burst of inspiration. It grows through many small conversations between the people who use it and the people who build it. Each iteration removes a little friction, clarifies a little intent, and turns an idea into something dependable.",
      "author": "Engineering Notes",
      "topics": [
        "programming",
        "tech"
      ]
    },
    {
      "text": "Artificial intelligence will not replace the human capacity for judgment, empathy, and creativity. It will instead raise the value of those qualities, because the easier it becomes to generate answers, the more important it becomes to know which questions are worth asking.",
      "author": "Future of Work Review",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "We are stuck with technology when what we really want is just stuff that works. How do you recognize something that is still technology? A good clue is if it comes with a manual, because the most successful technologies are those that vanish into the rhythm of daily life.",
      "author": "Douglas Adams (adapted)",
      "topics": [
        "tech"
      ]
    }
  ],
  "success": [
    {
      "text": "The only way to learn a new programming language is by writing programs in it.",
      "author": "Dennis Ritchie",
      "topics": [
        "programming",
        "success"
      ]
    },
    {
      "text": "Testing leads to failure, and failure leads to understanding.",
      "author": "Burt Rutan",
      "topics": [
        "programming",
        "success"
      ]
    },
    {
      "text": "Innovation distinguishes between a leader and a follower.",
      "author": "Steve Jobs",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "People who are crazy enough to think they can change the world are the ones who do.",
      "author": "Steve Jobs",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "The best way to predict the future is to invent it.",
      "author": "Alan Kay",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "The digital age demands not only new tools but also new ways of thinking and learning together.",
      "author": "Global Tech Insights",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "Automation does not replace people; it frees them for more meaningful work.",
      "author": "Anonymous",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "The future of AI is not about replacing humans; it is about amplifying human potential.",
      "author": "Anonymous",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "Every great technology begins as a strange idea that almost everyone dismissed.",
      "author": "Anonymous Inventor",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "The secret of getting ahead is getting started.",
      "author": "Mark Twain",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Well begun is half done.",
      "author": "Aristotle",
      "topics": [
        "success"
      ]
    },
    {
      "text": "It always seems impossible until it is done.",
      "author": "Nelson Mandela",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Success is not final, failure is not fatal: it is the courage to continue that counts.",
      "author": "Winston Churchill",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Believe you can and you are halfway there.",
      "author": "Theodore Roosevelt",
      "topics": [
        "success"
      ]
    },
    {
      "text": "The only way to do great work is to love what you do.",
      "author": "Steve Jobs",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Do not watch the clock; do what it does. Keep going.",
      "author": "Sam Levenson",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Quality is not an act, it is a habit.",
      "author": "Aristotle",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "Discipline is the bridge between goals and accomplishment.",
      "author": "Jim Rohn",
      "topics": [
        "success"
      ]
    },
    {
      "text": "The future belongs to those who believe in the beauty of their dreams.",
      "author": "Eleanor Roosevelt",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Your time is limited, so do not waste it living someone else is life.",
      "author": "Steve Jobs",
      "topics": [
        "success"
      ]
    },
    {
      "text": "The journey of a thousand miles begins with one step.",
      "author": "Lao Tzu",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "Do not wait to strike till the iron is hot; but make it hot by striking.",
      "author": "William Butler Yeats",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Whether you think you can, or you think you cannot, you are right.",
      "author": "Henry Ford",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Fall seven times, stand up eight.",
      "author": "Japanese Proverb",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Hardships often prepare ordinary people for an extraordinary destiny.",
      "author": "C. S. Lewis",
      "topics": [
        "success"
      ]
    },
    {
      "text": "The expert in anything was once a beginner.",
      "author": "Helen Hayes",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Success usually comes to those who are too busy to be looking for it.",
      "author": "Henry David Thoreau",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Opportunities do not happen. You create them.",
      "author": "Chris Grosser",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Do not be afraid to give up the good to go for the great.",
      "author": "John D. Rockefeller",
      "topics": [
        "success"
      ]
    },
    {
      "text": "I find that the harder I work, the more luck I seem to have.",
      "author": "Thomas Jefferson",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Success is walking from failure to failure with no loss of enthusiasm.",
      "author": "Winston Churchill",
      "topics": [
        "success"
      ]
    },
    {
      "text": "The secret of your future is hidden in your daily routine.",
      "author": "Mike Murdock",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Small daily improvements over time lead to stunning results.",
      "author": "Robin Sharma",
      "topics": [
        "success"
      ]
    },
    {
      "text": "You do not have to be great to start, but you have to start to be great.",
      "author": "Zig Ziglar",
      "topics": [
        "success"
      ]
    },
    {
      "text": "A goal without a plan is just a wish.",
      "author": "Antoine de Saint-Exupery",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Do not count the days, make the days count.",
      "author": "Muhammad Ali",
      "topics": [
        "success"
      ]
    },
    {
      "text": "It does not matter how slowly you go as long as you do not stop.",
      "author": "Confucius",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "Courage is not the absence of fear, but the triumph over it.",
      "author": "Nelson Mandela",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "The best time to plant a tree was twenty years ago. The second best time is now.",
      "author": "Chinese Proverb",
      "topics": [
        "success"
      ]
    },
    {
      "text": "If you want to lift yourself up, lift up someone else.",
      "author": "Booker T. Washington",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Great things are done by a series of small things brought together.",
      "author": "Vincent van Gogh",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Action is the foundational key to all success.",
      "author": "Pablo Picasso",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Motivation is what gets you started. Habit is what keeps you going.",
      "author": "Jim Ryun",
      "topics": [
        "success"
      ]
    },
    {
      "text": "The man who moves a mountain begins by carrying away small stones.",
      "author": "Confucius",
      "topics": [
        "success"
      ]
    },
    {
      "text": "What you get by achieving your goals is not as important as what you become by achieving your goals.",
      "author": "Zig Ziglar",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Start where you are. Use what you have. Do what you can.",
      "author": "Arthur Ashe",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Practice does not simply make perfect, it makes permanent.",
      "author": "Proverb",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Focus is a muscle. Practice is how you build it.",
      "author": "Anonymous",
      "topics": [
        "success"
      ]
    },
    {
      "text": "A balanced routine with deliberate practice, adequate rest, and curiosity forms the foundation of lifelong learning and sustained mastery.",
      "author": "Cognitive Science",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Mastery is not a destination but a daily decision to keep showing up and refining your craft.",
      "author": "The Daily Craft",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Every keystroke is a small vote for the kind of typist you are becoming.",
      "author": "Typing Mastery",
      "topics": [
        "success"
      ]
    },
    {
      "text": "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
      "author": "Will Durant",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "You have power over your mind, not outside events. Realize this, and you will find strength.",
      "author": "Marcus Aurelius",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "The only person you are destined to become is the person you decide to be.",
      "author": "Ralph Waldo Emerson",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "The greatest glory in living lies not in never falling, but in rising every time we fall.",
      "author": "Nelson Mandela",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "In the middle of difficulty lies opportunity.",
      "author": "Albert Einstein",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "Luck is what happens when preparation meets opportunity.",
      "author": "Seneca",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "First say to yourself what you would be; and then do what you have to do.",
      "author": "Epictetus",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "Carpe diem. Seize the day, boys. Make your lives extraordinary.",
      "author": "Dead Poets Society",
      "topics": [
        "movies",
        "success"
      ]
    },
    {
      "text": "Practice is the best of all instructors.",
      "author": "Publilius Syrus",
      "topics": [
        "success"
      ]
    },
    {
      "text": "We are what we repeatedly do; excellence is a habit, not an act.",
      "author": "Aristotle",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "The only limit to our realization of tomorrow is our doubts of today.",
      "author": "Franklin D. Roosevelt",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Write it down. Own it. The page does not judge; it only listens.",
      "author": "The Daily Craft",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Clear communication is the foundation of every successful organization. When employees understand their duties clearly, productivity improves naturally.",
      "author": "Peter Drucker",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Learning to touch type without looking at the keyboard saves hundreds of hours over the course of a professional career.",
      "author": "Typing Mastery",
      "topics": [
        "success"
      ]
    },
    {
      "text": "True craftsmanship lies in the attention paid to details that most observers will never notice. It is the steady refusal to compromise on quality when no one is watching, knowing that excellence is its own highest justification.",
      "author": "The Artisan Creed",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "Speed is a byproduct of accuracy. Chase precision first, and velocity will follow you home.",
      "author": "Typing Mastery",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Do not look down at the keys; trust your fingers to remember what your mind has practiced.",
      "author": "Typing Mastery",
      "topics": [
        "success"
      ]
    },
    {
      "text": "The keyboard is an instrument. Every test is a rehearsal, and every rehearsal is a chance to make music.",
      "author": "Typing Mastery",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Rhythm beats bursts. A steady pace carries you further than a sprint followed by a stumble.",
      "author": "Typing Mastery",
      "topics": [
        "success"
      ]
    },
    {
      "text": "It is not the critic who counts; not the man who points out how the strong man stumbles, or where the doer of deeds could have done them better. The credit belongs to the man who is actually in the arena, whose face is marred by dust and sweat and blood.",
      "author": "Theodore Roosevelt",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "Far better is it to dare mighty things, to win glorious triumphs, even though checkered by failure, than to take rank with those poor spirits who neither enjoy much nor suffer much, because they live in the gray twilight that knows not victory nor defeat.",
      "author": "Theodore Roosevelt",
      "topics": [
        "success"
      ]
    },
    {
      "text": "We choose to go to the moon in this decade and do the other things, not because they are easy, but because they are hard, because that goal will serve to organize and measure the best of our energies and skills, because that challenge is one that we are willing to accept.",
      "author": "John F. Kennedy",
      "topics": [
        "success",
        "tech"
      ]
    },
    {
      "text": "The function of education is to teach one to think intensively and to think critically. Intelligence plus character, that is the goal of true education. We must remember that intelligence is not enough; intelligence plus character is the goal of true education.",
      "author": "Martin Luther King Jr.",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "Twenty years from now you will be more disappointed by the things that you did not do than by the ones you did do. So throw off the bowlines. Sail away from the safe harbor. Catch the trade winds in your sails. Explore. Dream. Discover.",
      "author": "H. Jackson Brown Jr.",
      "topics": [
        "success"
      ]
    },
    {
      "text": "Our deepest fear is not that we are inadequate. Our deepest fear is that we are powerful beyond measure. It is our light, not our darkness that most frightens us. We ask ourselves, who am I to be brilliant, gorgeous, talented, fabulous? Actually, who are you not to be?",
      "author": "Marianne Williamson",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "When we are no longer able to change a situation, we are challenged to change ourselves. Everything can be taken from a man but one thing: the last of the human freedoms, to choose one is attitude in any given set of circumstances, to choose one is own way.",
      "author": "Viktor E. Frankl",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "The quality of the output is determined by the quality of the input. If you feed your mind with shallow distractions, your work will be shallow. If you feed it with deep questions, patient practice, and honest feedback, your work will slowly become extraordinary.",
      "author": "The Daily Craft",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "Artificial intelligence will not replace the human capacity for judgment, empathy, and creativity. It will instead raise the value of those qualities, because the easier it becomes to generate answers, the more important it becomes to know which questions are worth asking.",
      "author": "Future of Work Review",
      "topics": [
        "tech",
        "success"
      ]
    },
    {
      "text": "There is a vitality, a life force, an energy, a quickening that is translated through you into action, and because there is only one of you in all of time, this expression is unique. If you block it, it will never exist through any other medium and it will be lost.",
      "author": "Martha Graham",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "I have not failed. I have just found ten thousand ways that will not work. Every abandoned experiment, every rejected draft, and every broken prototype is not a waste of time if it brings you one step closer to the design that finally holds.",
      "author": "Thomas Edison (adapted)",
      "topics": [
        "success"
      ]
    },
    {
      "text": "In the beginner mind there are many possibilities, but in the expert mind there are few. The practice of typing, like any craft, rewards a beginner mind: stay curious, relax your hands, notice the small inefficiencies, and let accuracy grow before speed.",
      "author": "Shunryu Suzuki (adapted)",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "The secret of change is to focus all of your energy not on fighting the old, but on building the new. Do not spend your mornings mourning yesterday is mistakes. Spend them building one small habit that will make tomorrow is work a little brighter.",
      "author": "Socrates (adapted)",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "Reading is to the mind what exercise is to the body. It strengthens memory, sharpens language, expands imagination, and gives us the quiet confidence that comes from having lived many lives through the pages of books.",
      "author": "Joseph Addison (adapted)",
      "topics": [
        "movies",
        "success"
      ]
    },
    {
      "text": "A ship in harbor is safe, but that is not what ships are built for. The same is true of talent: it stagnates in comfort and grows in the presence of honest challenges, difficult deadlines, and audiences who expect something genuine.",
      "author": "John A. Shedd",
      "topics": [
        "success"
      ]
    },
    {
      "text": "To laugh often and much; to win the respect of intelligent people and the affection of children; to earn the appreciation of honest critics and endure the betrayal of false friends; to appreciate beauty; to leave the world a bit better. This is to have succeeded.",
      "author": "Ralph Waldo Emerson (adapted)",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "Every act of conscious learning requires the willingness to suffer an injury to your self-esteem. That is why young children, before they are aware of their own self-importance, learn so easily; and why older persons, especially if vain or important, cannot learn at all.",
      "author": "Thomas Szasz",
      "topics": [
        "philosophy",
        "success"
      ]
    }
  ],
  "philosophy": [
    {
      "text": "Simplicity is the prerequisite for reliability.",
      "author": "Edsger W. Dijkstra",
      "topics": [
        "programming",
        "philosophy"
      ]
    },
    {
      "text": "Simple things should be simple, complex things should be possible.",
      "author": "Alan Kay",
      "topics": [
        "programming",
        "philosophy"
      ]
    },
    {
      "text": "The most disastrous mistake an engineer can make is to assume that what worked in theory will succeed unchanged in practice.",
      "author": "Engineering Axiom",
      "topics": [
        "programming",
        "philosophy"
      ]
    },
    {
      "text": "Experience is the name everyone gives to their mistakes.",
      "author": "Oscar Wilde",
      "topics": [
        "philosophy",
        "programming"
      ]
    },
    {
      "text": "Simplicity is not a simple thing.",
      "author": "Anonymous",
      "topics": [
        "programming",
        "philosophy"
      ]
    },
    {
      "text": "The real question is not whether machines think but whether men do.",
      "author": "B. F. Skinner",
      "topics": [
        "tech",
        "philosophy"
      ]
    },
    {
      "text": "Quality is not an act, it is a habit.",
      "author": "Aristotle",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "The journey of a thousand miles begins with one step.",
      "author": "Lao Tzu",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "It does not matter how slowly you go as long as you do not stop.",
      "author": "Confucius",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "Courage is not the absence of fear, but the triumph over it.",
      "author": "Nelson Mandela",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "The unexamined life is not worth living.",
      "author": "Socrates",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "I think, therefore I am.",
      "author": "Rene Descartes",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "Man is condemned to be free.",
      "author": "Jean-Paul Sartre",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "He who has a why to live can bear almost any how.",
      "author": "Friedrich Nietzsche",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "That which does not kill us makes us stronger.",
      "author": "Friedrich Nietzsche",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "The limits of my language mean the limits of my world.",
      "author": "Ludwig Wittgenstein",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
      "author": "Will Durant",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "The only true wisdom is in knowing you know nothing.",
      "author": "Socrates",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "Happiness depends upon ourselves.",
      "author": "Aristotle",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "No man ever steps in the same river twice, for it is not the same river and he is not the same man.",
      "author": "Heraclitus",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "The impediment to action advances action. What stands in the way becomes the way.",
      "author": "Marcus Aurelius",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "Waste no more time arguing about what a good man should be. Be one.",
      "author": "Marcus Aurelius",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "You have power over your mind, not outside events. Realize this, and you will find strength.",
      "author": "Marcus Aurelius",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "Very little is needed to make a happy life; it is all within yourself, in your way of thinking.",
      "author": "Marcus Aurelius",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "Knowing yourself is the beginning of all wisdom.",
      "author": "Aristotle",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "To be yourself in a world that is constantly trying to make you something else is the greatest accomplishment.",
      "author": "Ralph Waldo Emerson",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "The only person you are destined to become is the person you decide to be.",
      "author": "Ralph Waldo Emerson",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "Life is really simple, but we insist on making it complicated.",
      "author": "Confucius",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "The greatest glory in living lies not in never falling, but in rising every time we fall.",
      "author": "Nelson Mandela",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "In the middle of difficulty lies opportunity.",
      "author": "Albert Einstein",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "The important thing is not to stop questioning. Curiosity has its own reason for existing.",
      "author": "Albert Einstein",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "Try not to become a man of success, but rather try to become a man of value.",
      "author": "Albert Einstein",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "Everything we hear is an opinion, not a fact. Everything we see is a perspective, not the truth.",
      "author": "Marcus Aurelius",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "The happiness of your life depends upon the quality of your thoughts.",
      "author": "Marcus Aurelius",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "It is not death that a man should fear, but he should fear never beginning to live.",
      "author": "Marcus Aurelius",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "The price good men pay for indifference to public affairs is to be ruled by evil men.",
      "author": "Plato",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "Science is what you know. Philosophy is what you do not know.",
      "author": "Bertrand Russell",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "The whole problem with the world is that fools and fanatics are always so certain of themselves, and wiser people so full of doubts.",
      "author": "Bertrand Russell",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "To teach is to learn twice.",
      "author": "Joseph Joubert",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "We suffer more often in imagination than in reality.",
      "author": "Seneca",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "Luck is what happens when preparation meets opportunity.",
      "author": "Seneca",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "No great thing is created suddenly.",
      "author": "Epictetus",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "First say to yourself what you would be; and then do what you have to do.",
      "author": "Epictetus",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "The happiness of your life depends upon the quality of your thoughts; therefore guard accordingly.",
      "author": "Marcus Aurelius",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "Not all those who wander are lost.",
      "author": "J. R. R. Tolkien",
      "topics": [
        "movies",
        "philosophy"
      ]
    },
    {
      "text": "It is our choices that show what we truly are, far more than our abilities.",
      "author": "J. K. Rowling",
      "topics": [
        "movies",
        "philosophy"
      ]
    },
    {
      "text": "All that is gold does not glitter, not all those who wander are lost.",
      "author": "J. R. R. Tolkien",
      "topics": [
        "movies",
        "philosophy"
      ]
    },
    {
      "text": "Until I feared I would lose it, I never loved to read. One does not love breathing.",
      "author": "Harper Lee",
      "topics": [
        "movies",
        "philosophy"
      ]
    },
    {
      "text": "We are what we repeatedly do; excellence is a habit, not an act.",
      "author": "Aristotle",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "Typography is two-dimensional architecture, based on experience and verified by the rules of rhythm, proportion, and harmony.",
      "author": "Willy Baumeister",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "Water is essential for all forms of life on this planet. Rivers, lakes, and oceans regulate climate and support agriculture. Protecting these finite resources from pollution and depletion remains one of the most urgent global challenges of our century.",
      "author": "Environmental Science",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "True craftsmanship lies in the attention paid to details that most observers will never notice. It is the steady refusal to compromise on quality when no one is watching, knowing that excellence is its own highest justification.",
      "author": "The Artisan Creed",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "The oldest and strongest emotion of mankind is fear, and the oldest and strongest kind of fear is fear of the unknown. Science and curiosity are the lanterns we carry into that darkness, not because they banish every shadow, but because they show us how much more there is to understand.",
      "author": "H. P. Lovecraft (adapted)",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "It is not the critic who counts; not the man who points out how the strong man stumbles, or where the doer of deeds could have done them better. The credit belongs to the man who is actually in the arena, whose face is marred by dust and sweat and blood.",
      "author": "Theodore Roosevelt",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "The function of education is to teach one to think intensively and to think critically. Intelligence plus character, that is the goal of true education. We must remember that intelligence is not enough; intelligence plus character is the goal of true education.",
      "author": "Martin Luther King Jr.",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "Our deepest fear is not that we are inadequate. Our deepest fear is that we are powerful beyond measure. It is our light, not our darkness that most frightens us. We ask ourselves, who am I to be brilliant, gorgeous, talented, fabulous? Actually, who are you not to be?",
      "author": "Marianne Williamson",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "The only thing we have to fear is fear itself, nameless, unreasoning, unjustified terror which paralyzes needed efforts to convert retreat into advance. In every dark hour of our national life, a leadership of frankness and vigor has met with that understanding and support of the people themselves.",
      "author": "Franklin D. Roosevelt",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "When we are no longer able to change a situation, we are challenged to change ourselves. Everything can be taken from a man but one thing: the last of the human freedoms, to choose one is attitude in any given set of circumstances, to choose one is own way.",
      "author": "Viktor E. Frankl",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "The quality of the output is determined by the quality of the input. If you feed your mind with shallow distractions, your work will be shallow. If you feed it with deep questions, patient practice, and honest feedback, your work will slowly become extraordinary.",
      "author": "The Daily Craft",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "Attention is the rarest and purest form of generosity. In a world that rewards speed and noise, the ability to sit quietly with a difficult problem and give it your full presence is quickly becoming one of the most valuable skills a person can cultivate.",
      "author": "Simone Weil (adapted)",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "There is a vitality, a life force, an energy, a quickening that is translated through you into action, and because there is only one of you in all of time, this expression is unique. If you block it, it will never exist through any other medium and it will be lost.",
      "author": "Martha Graham",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "In the beginner mind there are many possibilities, but in the expert mind there are few. The practice of typing, like any craft, rewards a beginner mind: stay curious, relax your hands, notice the small inefficiencies, and let accuracy grow before speed.",
      "author": "Shunryu Suzuki (adapted)",
      "topics": [
        "philosophy",
        "success"
      ]
    },
    {
      "text": "The secret of change is to focus all of your energy not on fighting the old, but on building the new. Do not spend your mornings mourning yesterday is mistakes. Spend them building one small habit that will make tomorrow is work a little brighter.",
      "author": "Socrates (adapted)",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "The world is full of obvious things which nobody by any chance ever observes. Look closely at the ordinary routines that shape your day, because the habits you barely notice are the ones quietly deciding how much you learn, how fast you improve, and how far you go.",
      "author": "Arthur Conan Doyle (adapted)",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "Typography is the craft of endowing human language with a durable visual form, and thus with an independent existence. Its heartwood is calligraphy, the dance of the pen on paper, and its branches reach into every page, screen, and sign that carries our words into the future.",
      "author": "Robert Bringhurst (adapted)",
      "topics": [
        "philosophy"
      ]
    },
    {
      "text": "To laugh often and much; to win the respect of intelligent people and the affection of children; to earn the appreciation of honest critics and endure the betrayal of false friends; to appreciate beauty; to leave the world a bit better. This is to have succeeded.",
      "author": "Ralph Waldo Emerson (adapted)",
      "topics": [
        "success",
        "philosophy"
      ]
    },
    {
      "text": "Every act of conscious learning requires the willingness to suffer an injury to your self-esteem. That is why young children, before they are aware of their own self-importance, learn so easily; and why older persons, especially if vain or important, cannot learn at all.",
      "author": "Thomas Szasz",
      "topics": [
        "philosophy",
        "success"
      ]
    }
  ],
  "programming": [
    {
      "text": "Programs must be written for people to read, and only incidentally for machines to execute.",
      "author": "Harold Abelson",
      "topics": [
        "programming",
        "tech"
      ]
    },
    {
      "text": "Premature optimization is the root of all evil.",
      "author": "Donald Knuth",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "Simplicity is the prerequisite for reliability.",
      "author": "Edsger W. Dijkstra",
      "topics": [
        "programming",
        "philosophy"
      ]
    },
    {
      "text": "Make it work, make it right, make it fast.",
      "author": "Kent Beck",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.",
      "author": "Martin Fowler",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "First, solve the problem. Then, write the code.",
      "author": "John Johnson",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "Code is like humor. When you have to explain it, it is bad.",
      "author": "Cory House",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "Talk is cheap. Show me the code.",
      "author": "Linus Torvalds",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "The best error message is the one that never shows up.",
      "author": "Thomas Fuchs",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "The only way to learn a new programming language is by writing programs in it.",
      "author": "Dennis Ritchie",
      "topics": [
        "programming",
        "success"
      ]
    },
    {
      "text": "Controlling complexity is the essence of computer programming.",
      "author": "Brian Kernighan",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "Deleted code is debugged code.",
      "author": "Jeff Sickel",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "Weeks of coding can save you hours of planning.",
      "author": "Anonymous Programmer",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "A good programmer is someone who always looks both ways before crossing a one-way street.",
      "author": "Doug Linder",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "Software is a great combination of artistry and engineering.",
      "author": "Bill Gates",
      "topics": [
        "programming",
        "tech"
      ]
    },
    {
      "text": "Debugging is twice as hard as writing the code in the first place. Therefore, if you write the code as cleverly as possible, you are, by definition, not smart enough to debug it.",
      "author": "Brian Kernighan",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "Simple things should be simple, complex things should be possible.",
      "author": "Alan Kay",
      "topics": [
        "programming",
        "philosophy"
      ]
    },
    {
      "text": "The computer was born to solve problems that did not exist before.",
      "author": "Bill Gates",
      "topics": [
        "programming",
        "tech"
      ]
    },
    {
      "text": "Testing leads to failure, and failure leads to understanding.",
      "author": "Burt Rutan",
      "topics": [
        "programming",
        "success"
      ]
    },
    {
      "text": "Programming is not about what you know; it is about what you can figure out.",
      "author": "Chris Pine",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "Before software can be reusable it first has to be usable.",
      "author": "Ralph Johnson",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "The most disastrous mistake an engineer can make is to assume that what worked in theory will succeed unchanged in practice.",
      "author": "Engineering Axiom",
      "topics": [
        "programming",
        "philosophy"
      ]
    },
    {
      "text": "Optimism is an occupational hazard of programming; feedback is the cure.",
      "author": "Kent Beck",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "Good code is its own best documentation. If you are about to add a comment, ask yourself: how can I improve the code so that this comment is not needed?",
      "author": "Steve McConnell",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "Experience is the name everyone gives to their mistakes.",
      "author": "Oscar Wilde",
      "topics": [
        "philosophy",
        "programming"
      ]
    },
    {
      "text": "Truth can only be found in one place: the code.",
      "author": "Robert C. Martin",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "Simplicity is not a simple thing.",
      "author": "Anonymous",
      "topics": [
        "programming",
        "philosophy"
      ]
    },
    {
      "text": "The function of good software is to make the complex appear to be simple.",
      "author": "Grady Booch",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "Measuring programming progress by lines of code is like measuring aircraft building progress by weight.",
      "author": "Bill Gates",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "Walking on water and developing software from a specification are easy if both are frozen.",
      "author": "Edward V. Berard",
      "topics": [
        "programming"
      ]
    },
    {
      "text": "Machines take me by surprise with great frequency.",
      "author": "Alan Turing",
      "topics": [
        "tech",
        "programming"
      ]
    },
    {
      "text": "Great software is not built in a single burst of inspiration. It grows through many small conversations between the people who use it and the people who build it. Each iteration removes a little friction, clarifies a little intent, and turns an idea into something dependable.",
      "author": "Engineering Notes",
      "topics": [
        "programming",
        "tech"
      ]
    },
    {
      "text": "The best programmers are not people who never make mistakes. They are people who have built systems that catch mistakes early, who listen carefully to feedback, and who treat every bug as a clue about how their understanding of the problem can become sharper.",
      "author": "Programming Wisdom",
      "topics": [
        "programming"
      ]
    }
  ],
  "movies": [
    {
      "text": "With great power comes great responsibility.",
      "author": "Spider-Man",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "May the Force be with you.",
      "author": "Star Wars",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "To infinity and beyond!",
      "author": "Toy Story",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Why so serious?",
      "author": "The Dark Knight",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "I will be back.",
      "author": "The Terminator",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Houston, we have a problem.",
      "author": "Apollo 13",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Show me the money!",
      "author": "Jerry Maguire",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "You cannot handle the truth!",
      "author": "A Few Good Men",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "There is no place like home.",
      "author": "The Wizard of Oz",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Life is like a box of chocolates. You never know what you are gonna get.",
      "author": "Forrest Gump",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Carpe diem. Seize the day, boys. Make your lives extraordinary.",
      "author": "Dead Poets Society",
      "topics": [
        "movies",
        "success"
      ]
    },
    {
      "text": "The stuff that dreams are made of.",
      "author": "The Maltese Falcon",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Keep your friends close, but your enemies closer.",
      "author": "The Godfather Part II",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "You talkin to me?",
      "author": "Taxi Driver",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "E.T. phone home.",
      "author": "E.T. the Extra-Terrestrial",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Here is looking at you, kid.",
      "author": "Casablanca",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Go ahead, make my day.",
      "author": "Sudden Impact",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "I am the king of the world!",
      "author": "Titanic",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Just keep swimming.",
      "author": "Finding Nemo",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Hakuna Matata! It means no worries.",
      "author": "The Lion King",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Adventure is out there!",
      "author": "Up",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Not all those who wander are lost.",
      "author": "J. R. R. Tolkien",
      "topics": [
        "movies",
        "philosophy"
      ]
    },
    {
      "text": "It is our choices that show what we truly are, far more than our abilities.",
      "author": "J. K. Rowling",
      "topics": [
        "movies",
        "philosophy"
      ]
    },
    {
      "text": "All that is gold does not glitter, not all those who wander are lost.",
      "author": "J. R. R. Tolkien",
      "topics": [
        "movies",
        "philosophy"
      ]
    },
    {
      "text": "So it goes.",
      "author": "Kurt Vonnegut",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "It was the best of times, it was the worst of times.",
      "author": "Charles Dickens",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Call me Ishmael.",
      "author": "Herman Melville",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Happy families are all alike; every unhappy family is unhappy in its own way.",
      "author": "Leo Tolstoy",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "The only thing we have to fear is fear itself.",
      "author": "Franklin D. Roosevelt",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Ask not what your country can do for you; ask what you can do for your country.",
      "author": "John F. Kennedy",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "I have a dream that my four little children will one day live in a nation where they will not be judged by the color of their skin but by the content of their character.",
      "author": "Martin Luther King Jr.",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "That is one small step for man, one giant leap for mankind.",
      "author": "Neil Armstrong",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "The reports of my death are greatly exaggerated.",
      "author": "Mark Twain",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "I came, I saw, I conquered.",
      "author": "Julius Caesar",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Frankly, my dear, I do not give a damn.",
      "author": "Gone with the Wind",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Round up the usual suspects.",
      "author": "Casablanca",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "You are gonna need a bigger boat.",
      "author": "Jaws",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Elementary, my dear Watson.",
      "author": "The Adventures of Sherlock Holmes",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "A reader lives a thousand lives before he dies. The man who never reads lives only one.",
      "author": "George R. R. Martin",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Until I feared I would lose it, I never loved to read. One does not love breathing.",
      "author": "Harper Lee",
      "topics": [
        "movies",
        "philosophy"
      ]
    },
    {
      "text": "The old library at the corner of the avenue had stood for over a century. Its polished wooden shelves, worn smooth by generations of eager hands, still held rare manuscripts alongside modern volumes, offering a quiet sanctuary from the noise of the bustling city.",
      "author": "Literary Archives",
      "topics": [
        "movies"
      ]
    },
    {
      "text": "Reading is to the mind what exercise is to the body. It strengthens memory, sharpens language, expands imagination, and gives us the quiet confidence that comes from having lived many lives through the pages of books.",
      "author": "Joseph Addison (adapted)",
      "topics": [
        "movies",
        "success"
      ]
    }
  ]
};

const QUOTES = {
  short: [
  {
    "text": "Premature optimization is the root of all evil.",
    "author": "Donald Knuth",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "Simplicity is the prerequisite for reliability.",
    "author": "Edsger W. Dijkstra",
    "topics": [
      "programming",
      "philosophy"
    ]
  },
  {
    "text": "Make it work, make it right, make it fast.",
    "author": "Kent Beck",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "First, solve the problem. Then, write the code.",
    "author": "John Johnson",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "Code is like humor. When you have to explain it, it is bad.",
    "author": "Cory House",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "Talk is cheap. Show me the code.",
    "author": "Linus Torvalds",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "The best error message is the one that never shows up.",
    "author": "Thomas Fuchs",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "Deleted code is debugged code.",
    "author": "Jeff Sickel",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "Weeks of coding can save you hours of planning.",
    "author": "Anonymous Programmer",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "Before software can be reusable it first has to be usable.",
    "author": "Ralph Johnson",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "Experience is the name everyone gives to their mistakes.",
    "author": "Oscar Wilde",
    "topics": [
      "philosophy",
      "programming"
    ]
  },
  {
    "text": "Truth can only be found in one place: the code.",
    "author": "Robert C. Martin",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "Simplicity is not a simple thing.",
    "author": "Anonymous",
    "topics": [
      "programming",
      "philosophy"
    ]
  },
  {
    "text": "Technology is best when it brings people together.",
    "author": "Matt Mullenweg",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "The science of today is the technology of tomorrow.",
    "author": "Edward Teller",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "Machines take me by surprise with great frequency.",
    "author": "Alan Turing",
    "topics": [
      "tech",
      "programming"
    ]
  },
  {
    "text": "We are changing the world with technology.",
    "author": "Bill Gates",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "Innovation distinguishes between a leader and a follower.",
    "author": "Steve Jobs",
    "topics": [
      "tech",
      "success"
    ]
  },
  {
    "text": "The best way to predict the future is to invent it.",
    "author": "Alan Kay",
    "topics": [
      "tech",
      "success"
    ]
  },
  {
    "text": "Artificial intelligence is the new electricity.",
    "author": "Andrew Ng",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "The secret of getting ahead is getting started.",
    "author": "Mark Twain",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Well begun is half done.",
    "author": "Aristotle",
    "topics": [
      "success"
    ]
  },
  {
    "text": "It always seems impossible until it is done.",
    "author": "Nelson Mandela",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Believe you can and you are halfway there.",
    "author": "Theodore Roosevelt",
    "topics": [
      "success"
    ]
  },
  {
    "text": "The only way to do great work is to love what you do.",
    "author": "Steve Jobs",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Do not watch the clock; do what it does. Keep going.",
    "author": "Sam Levenson",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Quality is not an act, it is a habit.",
    "author": "Aristotle",
    "topics": [
      "success",
      "philosophy"
    ]
  },
  {
    "text": "Discipline is the bridge between goals and accomplishment.",
    "author": "Jim Rohn",
    "topics": [
      "success"
    ]
  },
  {
    "text": "The journey of a thousand miles begins with one step.",
    "author": "Lao Tzu",
    "topics": [
      "success",
      "philosophy"
    ]
  },
  {
    "text": "Fall seven times, stand up eight.",
    "author": "Japanese Proverb",
    "topics": [
      "success"
    ]
  },
  {
    "text": "The expert in anything was once a beginner.",
    "author": "Helen Hayes",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Opportunities do not happen. You create them.",
    "author": "Chris Grosser",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Do not be afraid to give up the good to go for the great.",
    "author": "John D. Rockefeller",
    "topics": [
      "success"
    ]
  },
  {
    "text": "The secret of your future is hidden in your daily routine.",
    "author": "Mike Murdock",
    "topics": [
      "success"
    ]
  },
  {
    "text": "A goal without a plan is just a wish.",
    "author": "Antoine de Saint-Exupery",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Do not count the days, make the days count.",
    "author": "Muhammad Ali",
    "topics": [
      "success"
    ]
  },
  {
    "text": "If you want to lift yourself up, lift up someone else.",
    "author": "Booker T. Washington",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Action is the foundational key to all success.",
    "author": "Pablo Picasso",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Start where you are. Use what you have. Do what you can.",
    "author": "Arthur Ashe",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Practice does not simply make perfect, it makes permanent.",
    "author": "Proverb",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Focus is a muscle. Practice is how you build it.",
    "author": "Anonymous",
    "topics": [
      "success"
    ]
  },
  {
    "text": "The unexamined life is not worth living.",
    "author": "Socrates",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "I think, therefore I am.",
    "author": "Rene Descartes",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "Man is condemned to be free.",
    "author": "Jean-Paul Sartre",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "He who has a why to live can bear almost any how.",
    "author": "Friedrich Nietzsche",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "That which does not kill us makes us stronger.",
    "author": "Friedrich Nietzsche",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "The limits of my language mean the limits of my world.",
    "author": "Ludwig Wittgenstein",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "The only true wisdom is in knowing you know nothing.",
    "author": "Socrates",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "Happiness depends upon ourselves.",
    "author": "Aristotle",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "Knowing yourself is the beginning of all wisdom.",
    "author": "Aristotle",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "In the middle of difficulty lies opportunity.",
    "author": "Albert Einstein",
    "topics": [
      "philosophy",
      "success"
    ]
  },
  {
    "text": "To teach is to learn twice.",
    "author": "Joseph Joubert",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "We suffer more often in imagination than in reality.",
    "author": "Seneca",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "Luck is what happens when preparation meets opportunity.",
    "author": "Seneca",
    "topics": [
      "philosophy",
      "success"
    ]
  },
  {
    "text": "No great thing is created suddenly.",
    "author": "Epictetus",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "With great power comes great responsibility.",
    "author": "Spider-Man",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "May the Force be with you.",
    "author": "Star Wars",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "To infinity and beyond!",
    "author": "Toy Story",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Why so serious?",
    "author": "The Dark Knight",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "I will be back.",
    "author": "The Terminator",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Houston, we have a problem.",
    "author": "Apollo 13",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Show me the money!",
    "author": "Jerry Maguire",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "You cannot handle the truth!",
    "author": "A Few Good Men",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "There is no place like home.",
    "author": "The Wizard of Oz",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "The stuff that dreams are made of.",
    "author": "The Maltese Falcon",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Keep your friends close, but your enemies closer.",
    "author": "The Godfather Part II",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "You talkin to me?",
    "author": "Taxi Driver",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "E.T. phone home.",
    "author": "E.T. the Extra-Terrestrial",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Here is looking at you, kid.",
    "author": "Casablanca",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Go ahead, make my day.",
    "author": "Sudden Impact",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "I am the king of the world!",
    "author": "Titanic",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Just keep swimming.",
    "author": "Finding Nemo",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Hakuna Matata! It means no worries.",
    "author": "The Lion King",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Adventure is out there!",
    "author": "Up",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Not all those who wander are lost.",
    "author": "J. R. R. Tolkien",
    "topics": [
      "movies",
      "philosophy"
    ]
  },
  {
    "text": "So it goes.",
    "author": "Kurt Vonnegut",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "It was the best of times, it was the worst of times.",
    "author": "Charles Dickens",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Call me Ishmael.",
    "author": "Herman Melville",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "The only thing we have to fear is fear itself.",
    "author": "Franklin D. Roosevelt",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "That is one small step for man, one giant leap for mankind.",
    "author": "Neil Armstrong",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "The reports of my death are greatly exaggerated.",
    "author": "Mark Twain",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "I came, I saw, I conquered.",
    "author": "Julius Caesar",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Frankly, my dear, I do not give a damn.",
    "author": "Gone with the Wind",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Round up the usual suspects.",
    "author": "Casablanca",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "You are gonna need a bigger boat.",
    "author": "Jaws",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Elementary, my dear Watson.",
    "author": "The Adventures of Sherlock Holmes",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Practice is the best of all instructors.",
    "author": "Publilius Syrus",
    "topics": [
      "success"
    ]
  }
],
  medium: [
  {
    "text": "Programs must be written for people to read, and only incidentally for machines to execute.",
    "author": "Harold Abelson",
    "topics": [
      "programming",
      "tech"
    ]
  },
  {
    "text": "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.",
    "author": "Martin Fowler",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "The only way to learn a new programming language is by writing programs in it.",
    "author": "Dennis Ritchie",
    "topics": [
      "programming",
      "success"
    ]
  },
  {
    "text": "Controlling complexity is the essence of computer programming.",
    "author": "Brian Kernighan",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "A good programmer is someone who always looks both ways before crossing a one-way street.",
    "author": "Doug Linder",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "Software is a great combination of artistry and engineering.",
    "author": "Bill Gates",
    "topics": [
      "programming",
      "tech"
    ]
  },
  {
    "text": "Simple things should be simple, complex things should be possible.",
    "author": "Alan Kay",
    "topics": [
      "programming",
      "philosophy"
    ]
  },
  {
    "text": "The computer was born to solve problems that did not exist before.",
    "author": "Bill Gates",
    "topics": [
      "programming",
      "tech"
    ]
  },
  {
    "text": "Testing leads to failure, and failure leads to understanding.",
    "author": "Burt Rutan",
    "topics": [
      "programming",
      "success"
    ]
  },
  {
    "text": "Programming is not about what you know; it is about what you can figure out.",
    "author": "Chris Pine",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "Optimism is an occupational hazard of programming; feedback is the cure.",
    "author": "Kent Beck",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "The function of good software is to make the complex appear to be simple.",
    "author": "Grady Booch",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "Measuring programming progress by lines of code is like measuring aircraft building progress by weight.",
    "author": "Bill Gates",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "Walking on water and developing software from a specification are easy if both are frozen.",
    "author": "Edward V. Berard",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "The real question is not whether machines think but whether men do.",
    "author": "B. F. Skinner",
    "topics": [
      "tech",
      "philosophy"
    ]
  },
  {
    "text": "Any sufficiently advanced technology is indistinguishable from magic.",
    "author": "Arthur C. Clarke",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "AI is likely to be either the best or worst thing to happen to humanity.",
    "author": "Stephen Hawking",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "The internet is becoming the town square for the global village of tomorrow.",
    "author": "Bill Gates",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "Design is not just what it looks like and feels like. Design is how it works.",
    "author": "Steve Jobs",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "People who are crazy enough to think they can change the world are the ones who do.",
    "author": "Steve Jobs",
    "topics": [
      "tech",
      "success"
    ]
  },
  {
    "text": "The digital revolution is far more significant than the invention of writing or even of printing.",
    "author": "Douglas Engelbart",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "Our intelligence is what makes us human, and AI is an extension of that quality.",
    "author": "Yann LeCun",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "The key to artificial intelligence has always been the representation.",
    "author": "Jeff Hawkins",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "The digital age demands not only new tools but also new ways of thinking and learning together.",
    "author": "Global Tech Insights",
    "topics": [
      "tech",
      "success"
    ]
  },
  {
    "text": "Data is the new oil, but like oil it must be refined with care before it powers anything valuable.",
    "author": "Anonymous",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "Automation does not replace people; it frees them for more meaningful work.",
    "author": "Anonymous",
    "topics": [
      "tech",
      "success"
    ]
  },
  {
    "text": "The future of AI is not about replacing humans; it is about amplifying human potential.",
    "author": "Anonymous",
    "topics": [
      "tech",
      "success"
    ]
  },
  {
    "text": "Every great technology begins as a strange idea that almost everyone dismissed.",
    "author": "Anonymous Inventor",
    "topics": [
      "tech",
      "success"
    ]
  },
  {
    "text": "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    "author": "Winston Churchill",
    "topics": [
      "success"
    ]
  },
  {
    "text": "The future belongs to those who believe in the beauty of their dreams.",
    "author": "Eleanor Roosevelt",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Your time is limited, so do not waste it living someone else is life.",
    "author": "Steve Jobs",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Do not wait to strike till the iron is hot; but make it hot by striking.",
    "author": "William Butler Yeats",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Whether you think you can, or you think you cannot, you are right.",
    "author": "Henry Ford",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Hardships often prepare ordinary people for an extraordinary destiny.",
    "author": "C. S. Lewis",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Success usually comes to those who are too busy to be looking for it.",
    "author": "Henry David Thoreau",
    "topics": [
      "success"
    ]
  },
  {
    "text": "I find that the harder I work, the more luck I seem to have.",
    "author": "Thomas Jefferson",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Success is walking from failure to failure with no loss of enthusiasm.",
    "author": "Winston Churchill",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Small daily improvements over time lead to stunning results.",
    "author": "Robin Sharma",
    "topics": [
      "success"
    ]
  },
  {
    "text": "You do not have to be great to start, but you have to start to be great.",
    "author": "Zig Ziglar",
    "topics": [
      "success"
    ]
  },
  {
    "text": "It does not matter how slowly you go as long as you do not stop.",
    "author": "Confucius",
    "topics": [
      "success",
      "philosophy"
    ]
  },
  {
    "text": "Courage is not the absence of fear, but the triumph over it.",
    "author": "Nelson Mandela",
    "topics": [
      "success",
      "philosophy"
    ]
  },
  {
    "text": "The best time to plant a tree was twenty years ago. The second best time is now.",
    "author": "Chinese Proverb",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Great things are done by a series of small things brought together.",
    "author": "Vincent van Gogh",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Motivation is what gets you started. Habit is what keeps you going.",
    "author": "Jim Ryun",
    "topics": [
      "success"
    ]
  },
  {
    "text": "The man who moves a mountain begins by carrying away small stones.",
    "author": "Confucius",
    "topics": [
      "success"
    ]
  },
  {
    "text": "What you get by achieving your goals is not as important as what you become by achieving your goals.",
    "author": "Zig Ziglar",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Mastery is not a destination but a daily decision to keep showing up and refining your craft.",
    "author": "The Daily Craft",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Every keystroke is a small vote for the kind of typist you are becoming.",
    "author": "Typing Mastery",
    "topics": [
      "success"
    ]
  },
  {
    "text": "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
    "author": "Will Durant",
    "topics": [
      "philosophy",
      "success"
    ]
  },
  {
    "text": "No man ever steps in the same river twice, for it is not the same river and he is not the same man.",
    "author": "Heraclitus",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "The impediment to action advances action. What stands in the way becomes the way.",
    "author": "Marcus Aurelius",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "Waste no more time arguing about what a good man should be. Be one.",
    "author": "Marcus Aurelius",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "You have power over your mind, not outside events. Realize this, and you will find strength.",
    "author": "Marcus Aurelius",
    "topics": [
      "philosophy",
      "success"
    ]
  },
  {
    "text": "Very little is needed to make a happy life; it is all within yourself, in your way of thinking.",
    "author": "Marcus Aurelius",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "To be yourself in a world that is constantly trying to make you something else is the greatest accomplishment.",
    "author": "Ralph Waldo Emerson",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "The only person you are destined to become is the person you decide to be.",
    "author": "Ralph Waldo Emerson",
    "topics": [
      "philosophy",
      "success"
    ]
  },
  {
    "text": "Life is really simple, but we insist on making it complicated.",
    "author": "Confucius",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "The greatest glory in living lies not in never falling, but in rising every time we fall.",
    "author": "Nelson Mandela",
    "topics": [
      "philosophy",
      "success"
    ]
  },
  {
    "text": "The important thing is not to stop questioning. Curiosity has its own reason for existing.",
    "author": "Albert Einstein",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "Try not to become a man of success, but rather try to become a man of value.",
    "author": "Albert Einstein",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "Everything we hear is an opinion, not a fact. Everything we see is a perspective, not the truth.",
    "author": "Marcus Aurelius",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "The happiness of your life depends upon the quality of your thoughts.",
    "author": "Marcus Aurelius",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "It is not death that a man should fear, but he should fear never beginning to live.",
    "author": "Marcus Aurelius",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "The price good men pay for indifference to public affairs is to be ruled by evil men.",
    "author": "Plato",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "Science is what you know. Philosophy is what you do not know.",
    "author": "Bertrand Russell",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "First say to yourself what you would be; and then do what you have to do.",
    "author": "Epictetus",
    "topics": [
      "philosophy",
      "success"
    ]
  },
  {
    "text": "The happiness of your life depends upon the quality of your thoughts; therefore guard accordingly.",
    "author": "Marcus Aurelius",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "Life is like a box of chocolates. You never know what you are gonna get.",
    "author": "Forrest Gump",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Carpe diem. Seize the day, boys. Make your lives extraordinary.",
    "author": "Dead Poets Society",
    "topics": [
      "movies",
      "success"
    ]
  },
  {
    "text": "It is our choices that show what we truly are, far more than our abilities.",
    "author": "J. K. Rowling",
    "topics": [
      "movies",
      "philosophy"
    ]
  },
  {
    "text": "All that is gold does not glitter, not all those who wander are lost.",
    "author": "J. R. R. Tolkien",
    "topics": [
      "movies",
      "philosophy"
    ]
  },
  {
    "text": "Happy families are all alike; every unhappy family is unhappy in its own way.",
    "author": "Leo Tolstoy",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Ask not what your country can do for you; ask what you can do for your country.",
    "author": "John F. Kennedy",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "A reader lives a thousand lives before he dies. The man who never reads lives only one.",
    "author": "George R. R. Martin",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Until I feared I would lose it, I never loved to read. One does not love breathing.",
    "author": "Harper Lee",
    "topics": [
      "movies",
      "philosophy"
    ]
  },
  {
    "text": "We are what we repeatedly do; excellence is a habit, not an act.",
    "author": "Aristotle",
    "topics": [
      "success",
      "philosophy"
    ]
  },
  {
    "text": "The only limit to our realization of tomorrow is our doubts of today.",
    "author": "Franklin D. Roosevelt",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Write it down. Own it. The page does not judge; it only listens.",
    "author": "The Daily Craft",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Technology continues to reshape the way people work, learn, and collaborate across borders, languages, and time zones.",
    "author": "Global Tech Insights",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "Speed is a byproduct of accuracy. Chase precision first, and velocity will follow you home.",
    "author": "Typing Mastery",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Do not look down at the keys; trust your fingers to remember what your mind has practiced.",
    "author": "Typing Mastery",
    "topics": [
      "success"
    ]
  },
  {
    "text": "The keyboard is an instrument. Every test is a rehearsal, and every rehearsal is a chance to make music.",
    "author": "Typing Mastery",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Rhythm beats bursts. A steady pace carries you further than a sprint followed by a stumble.",
    "author": "Typing Mastery",
    "topics": [
      "success"
    ]
  }
],
  long: [
  {
    "text": "Debugging is twice as hard as writing the code in the first place. Therefore, if you write the code as cleverly as possible, you are, by definition, not smart enough to debug it.",
    "author": "Brian Kernighan",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "The most disastrous mistake an engineer can make is to assume that what worked in theory will succeed unchanged in practice.",
    "author": "Engineering Axiom",
    "topics": [
      "programming",
      "philosophy"
    ]
  },
  {
    "text": "Good code is its own best documentation. If you are about to add a comment, ask yourself: how can I improve the code so that this comment is not needed?",
    "author": "Steve McConnell",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "The most profound technologies are those that disappear. They weave themselves into the fabric of everyday life until they are indistinguishable from it.",
    "author": "Mark Weiser",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "The advance of technology is based on making it fit in so that you do not really even notice it, so it is part of everyday life.",
    "author": "Bill Gates",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "Computers are incredibly fast, accurate, and stupid; humans are incredibly slow, inaccurate, and brilliant; together they are powerful beyond imagination.",
    "author": "Albert Einstein",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "A balanced routine with deliberate practice, adequate rest, and curiosity forms the foundation of lifelong learning and sustained mastery.",
    "author": "Cognitive Science",
    "topics": [
      "success"
    ]
  },
  {
    "text": "The whole problem with the world is that fools and fanatics are always so certain of themselves, and wiser people so full of doubts.",
    "author": "Bertrand Russell",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "I have a dream that my four little children will one day live in a nation where they will not be judged by the color of their skin but by the content of their character.",
    "author": "Martin Luther King Jr.",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "Clear communication is the foundation of every successful organization. When employees understand their duties clearly, productivity improves naturally.",
    "author": "Peter Drucker",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Learning to touch type without looking at the keyboard saves hundreds of hours over the course of a professional career.",
    "author": "Typing Mastery",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Typography is two-dimensional architecture, based on experience and verified by the rules of rhythm, proportion, and harmony.",
    "author": "Willy Baumeister",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "Water is essential for all forms of life on this planet. Rivers, lakes, and oceans regulate climate and support agriculture. Protecting these finite resources from pollution and depletion remains one of the most urgent global challenges of our century.",
    "author": "Environmental Science",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "The old library at the corner of the avenue had stood for over a century. Its polished wooden shelves, worn smooth by generations of eager hands, still held rare manuscripts alongside modern volumes, offering a quiet sanctuary from the noise of the bustling city.",
    "author": "Literary Archives",
    "topics": [
      "movies"
    ]
  },
  {
    "text": "True craftsmanship lies in the attention paid to details that most observers will never notice. It is the steady refusal to compromise on quality when no one is watching, knowing that excellence is its own highest justification.",
    "author": "The Artisan Creed",
    "topics": [
      "philosophy",
      "success"
    ]
  },
  {
    "text": "The oldest and strongest emotion of mankind is fear, and the oldest and strongest kind of fear is fear of the unknown. Science and curiosity are the lanterns we carry into that darkness, not because they banish every shadow, but because they show us how much more there is to understand.",
    "author": "H. P. Lovecraft (adapted)",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "It is not the critic who counts; not the man who points out how the strong man stumbles, or where the doer of deeds could have done them better. The credit belongs to the man who is actually in the arena, whose face is marred by dust and sweat and blood.",
    "author": "Theodore Roosevelt",
    "topics": [
      "success",
      "philosophy"
    ]
  },
  {
    "text": "Far better is it to dare mighty things, to win glorious triumphs, even though checkered by failure, than to take rank with those poor spirits who neither enjoy much nor suffer much, because they live in the gray twilight that knows not victory nor defeat.",
    "author": "Theodore Roosevelt",
    "topics": [
      "success"
    ]
  },
  {
    "text": "We choose to go to the moon in this decade and do the other things, not because they are easy, but because they are hard, because that goal will serve to organize and measure the best of our energies and skills, because that challenge is one that we are willing to accept.",
    "author": "John F. Kennedy",
    "topics": [
      "success",
      "tech"
    ]
  },
  {
    "text": "The function of education is to teach one to think intensively and to think critically. Intelligence plus character, that is the goal of true education. We must remember that intelligence is not enough; intelligence plus character is the goal of true education.",
    "author": "Martin Luther King Jr.",
    "topics": [
      "philosophy",
      "success"
    ]
  },
  {
    "text": "Twenty years from now you will be more disappointed by the things that you did not do than by the ones you did do. So throw off the bowlines. Sail away from the safe harbor. Catch the trade winds in your sails. Explore. Dream. Discover.",
    "author": "H. Jackson Brown Jr.",
    "topics": [
      "success"
    ]
  },
  {
    "text": "Our deepest fear is not that we are inadequate. Our deepest fear is that we are powerful beyond measure. It is our light, not our darkness that most frightens us. We ask ourselves, who am I to be brilliant, gorgeous, talented, fabulous? Actually, who are you not to be?",
    "author": "Marianne Williamson",
    "topics": [
      "philosophy",
      "success"
    ]
  },
  {
    "text": "The only thing we have to fear is fear itself, nameless, unreasoning, unjustified terror which paralyzes needed efforts to convert retreat into advance. In every dark hour of our national life, a leadership of frankness and vigor has met with that understanding and support of the people themselves.",
    "author": "Franklin D. Roosevelt",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "When we are no longer able to change a situation, we are challenged to change ourselves. Everything can be taken from a man but one thing: the last of the human freedoms, to choose one is attitude in any given set of circumstances, to choose one is own way.",
    "author": "Viktor E. Frankl",
    "topics": [
      "philosophy",
      "success"
    ]
  },
  {
    "text": "The quality of the output is determined by the quality of the input. If you feed your mind with shallow distractions, your work will be shallow. If you feed it with deep questions, patient practice, and honest feedback, your work will slowly become extraordinary.",
    "author": "The Daily Craft",
    "topics": [
      "success",
      "philosophy"
    ]
  },
  {
    "text": "Great software is not built in a single burst of inspiration. It grows through many small conversations between the people who use it and the people who build it. Each iteration removes a little friction, clarifies a little intent, and turns an idea into something dependable.",
    "author": "Engineering Notes",
    "topics": [
      "programming",
      "tech"
    ]
  },
  {
    "text": "Attention is the rarest and purest form of generosity. In a world that rewards speed and noise, the ability to sit quietly with a difficult problem and give it your full presence is quickly becoming one of the most valuable skills a person can cultivate.",
    "author": "Simone Weil (adapted)",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "The best programmers are not people who never make mistakes. They are people who have built systems that catch mistakes early, who listen carefully to feedback, and who treat every bug as a clue about how their understanding of the problem can become sharper.",
    "author": "Programming Wisdom",
    "topics": [
      "programming"
    ]
  },
  {
    "text": "Artificial intelligence will not replace the human capacity for judgment, empathy, and creativity. It will instead raise the value of those qualities, because the easier it becomes to generate answers, the more important it becomes to know which questions are worth asking.",
    "author": "Future of Work Review",
    "topics": [
      "tech",
      "success"
    ]
  },
  {
    "text": "We are stuck with technology when what we really want is just stuff that works. How do you recognize something that is still technology? A good clue is if it comes with a manual, because the most successful technologies are those that vanish into the rhythm of daily life.",
    "author": "Douglas Adams (adapted)",
    "topics": [
      "tech"
    ]
  },
  {
    "text": "There is a vitality, a life force, an energy, a quickening that is translated through you into action, and because there is only one of you in all of time, this expression is unique. If you block it, it will never exist through any other medium and it will be lost.",
    "author": "Martha Graham",
    "topics": [
      "success",
      "philosophy"
    ]
  },
  {
    "text": "I have not failed. I have just found ten thousand ways that will not work. Every abandoned experiment, every rejected draft, and every broken prototype is not a waste of time if it brings you one step closer to the design that finally holds.",
    "author": "Thomas Edison (adapted)",
    "topics": [
      "success"
    ]
  },
  {
    "text": "In the beginner mind there are many possibilities, but in the expert mind there are few. The practice of typing, like any craft, rewards a beginner mind: stay curious, relax your hands, notice the small inefficiencies, and let accuracy grow before speed.",
    "author": "Shunryu Suzuki (adapted)",
    "topics": [
      "philosophy",
      "success"
    ]
  },
  {
    "text": "The secret of change is to focus all of your energy not on fighting the old, but on building the new. Do not spend your mornings mourning yesterday is mistakes. Spend them building one small habit that will make tomorrow is work a little brighter.",
    "author": "Socrates (adapted)",
    "topics": [
      "success",
      "philosophy"
    ]
  },
  {
    "text": "The world is full of obvious things which nobody by any chance ever observes. Look closely at the ordinary routines that shape your day, because the habits you barely notice are the ones quietly deciding how much you learn, how fast you improve, and how far you go.",
    "author": "Arthur Conan Doyle (adapted)",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "Typography is the craft of endowing human language with a durable visual form, and thus with an independent existence. Its heartwood is calligraphy, the dance of the pen on paper, and its branches reach into every page, screen, and sign that carries our words into the future.",
    "author": "Robert Bringhurst (adapted)",
    "topics": [
      "philosophy"
    ]
  },
  {
    "text": "Reading is to the mind what exercise is to the body. It strengthens memory, sharpens language, expands imagination, and gives us the quiet confidence that comes from having lived many lives through the pages of books.",
    "author": "Joseph Addison (adapted)",
    "topics": [
      "movies",
      "success"
    ]
  },
  {
    "text": "A ship in harbor is safe, but that is not what ships are built for. The same is true of talent: it stagnates in comfort and grows in the presence of honest challenges, difficult deadlines, and audiences who expect something genuine.",
    "author": "John A. Shedd",
    "topics": [
      "success"
    ]
  },
  {
    "text": "To laugh often and much; to win the respect of intelligent people and the affection of children; to earn the appreciation of honest critics and endure the betrayal of false friends; to appreciate beauty; to leave the world a bit better. This is to have succeeded.",
    "author": "Ralph Waldo Emerson (adapted)",
    "topics": [
      "success",
      "philosophy"
    ]
  },
  {
    "text": "Every act of conscious learning requires the willingness to suffer an injury to your self-esteem. That is why young children, before they are aware of their own self-importance, learn so easily; and why older persons, especially if vain or important, cannot learn at all.",
    "author": "Thomas Szasz",
    "topics": [
      "philosophy",
      "success"
    ]
  }
],
  topics: QUOTE_TOPICS
};

// Export to window for vanilla JS access
if (typeof window !== 'undefined') {
  window.COMMON_WORDS = COMMON_WORDS;
  window.TECH_WORDS = TECH_WORDS;
  window.SCIENCE_WORDS = SCIENCE_WORDS;
  window.ADVANCED_WORDS = ADVANCED_WORDS;
  window.QUOTES = QUOTES;
  window.QUOTE_TOPICS = QUOTE_TOPICS;
}
