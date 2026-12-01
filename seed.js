window.DUCKPAD_SEED = {
  courses: ["DSA", "Real Analysis", "Linear Algebra", "Design Thinking"],

  board: [
    {
      id: "b1",
      course: "Real Analysis",
      title: "What does \"for all epsilon\" actually mean?",
      text: "Stuck: the limit definition says for every epsilon > 0 there is an N. i keep reading epsilon as one fixed small number\nTried: reread the notes and the 1/n example\nGuess: is epsilon something the other person picks, and i have to survive any choice?",
      type: "concept",
      needBy: "week",
      metoo: 6,
      ago: "3 h"
    },
    {
      id: "b2",
      course: "Real Analysis",
      title: "Does x^n converge uniformly on [0,1)?",
      text: "Goal: sheet 4, decide if f_n(x) = x^n converges uniformly on [0,1)\nStuck: i showed the pointwise limit is 0 but i don't know how to test uniform\nTried: fixed x = 1/2 and it clearly goes to 0 fast\nGuess: maybe uniform because every single point goes to 0?",
      type: "graded",
      needBy: "tonight",
      metoo: 4,
      ago: "40 min"
    },
    {
      id: "b3",
      course: "Real Analysis",
      title: "How should I approach showing a sequence is Cauchy?",
      text: "Goal: show a sequence with |a_(n+1) - a_n| <= 1/2^n is Cauchy\nStuck: the condition is only about consecutive terms but Cauchy needs |a_m - a_n| for any m > n\nTried: wrote a_m - a_n as a chain of consecutive differences, not sure if that is allowed",
      type: "approach",
      needBy: "norush",
      metoo: 2,
      ago: "yesterday"
    },
    {
      id: "b4",
      course: "Linear Algebra",
      title: "Does rank 2 on a 3x3 matrix mean no inverse?",
      text: "Stuck: the sheet says a 3x3 matrix has rank 2 and asks about invertibility. i can't connect rank to the inverse\nTried: row reduced a similar one, got two pivots and one zero row\nGuess: a missing pivot means a free variable, so Ax = 0 has a nonzero solution?",
      type: "concept",
      needBy: "morning",
      metoo: 5,
      ago: "1 h"
    },
    {
      id: "b5",
      course: "Linear Algebra",
      title: "How do I read independence off a row-reduced matrix?",
      text: "Goal: assignment 2, check whether three vectors in R^3 are independent\nStuck: i put them as columns, row reduced, and one column has no pivot. i don't know what that says about independence\nTried: set up c1v1 + c2v2 + c3v3 = 0 and got a free variable",
      type: "graded",
      needBy: "tonight",
      metoo: 3,
      ago: "2 h"
    },
    {
      id: "b6",
      course: "DSA",
      title: "How should I approach shortest moves in a grid maze?",
      text: "Goal: lab, find the minimum number of moves from S to E in a grid maze\nStuck: not sure whether to use bfs or dfs\nTried: dfs with a visited set. it finds a path but not always the shortest one\nGuess: bfs, because it goes level by level?",
      type: "approach",
      needBy: "tonight",
      metoo: 7,
      ago: "25 min"
    },
    {
      id: "b7",
      course: "DSA",
      title: "Why does my top-k heap return k-1 items sometimes?",
      text: "Goal: assignment 2, return the k largest numbers using a min-heap of size k\nStuck: for some inputs my output has k-1 elements\nTried: printed the heap size after every push. my loop starts at index 1 because i pushed nums[0] before it",
      type: "graded",
      needBy: "morning",
      metoo: 1,
      ago: "3 h"
    },
    {
      id: "b8",
      course: "DSA",
      title: "Is a heap just a sorted array?",
      text: "we did heaps in class and the prof said the smallest element is always at the top. so is the array just sorted? i printed a heap list from python and it was not sorted but the first element was the smallest. confused about what order the rest of it is in",
      type: "concept",
      needBy: "norush",
      metoo: 4,
      ago: "yesterday"
    },
    {
      id: "b9",
      course: "Design Thinking",
      title: "Is a persona the same as a stakeholder?",
      text: "Goal: write the persona for our project\nStuck: our hostel warden affects the project a lot but we never interviewed a student like him. unsure if he can be a persona\nTried: made a card for him with age, hobbies and a photo\nGuess: stakeholder is anyone affected, persona is built from patterns in one user group?",
      type: "concept",
      needBy: "week",
      metoo: 3,
      ago: "yesterday"
    },
    {
      id: "b10",
      course: "Design Thinking",
      title: "Is my HMW question too broad?",
      text: "Goal: write an HMW from our POV statement\nStuck: ours is \"How might we improve student life on campus?\" and the TA circled it without saying why\nTried: added \"mental health\" to it but that feels even bigger",
      type: "approach",
      needBy: "morning",
      metoo: 5,
      ago: "5 h"
    }
  ],

  archive: [
    {
      id: "a1",
      course: "DSA",
      title: "What does a recursive call return to?",
      level: "basic",
      tags: ["Recursion"],
      text: "Stuck: factorial(3) calls factorial(2). i can't picture where the answer from factorial(2) goes\nTried: printed inside the function and the numbers came out in a strange order",
      reply: "Each call waits at the line where it made the recursive call. When factorial(2) returns 2, that value replaces the call inside factorial(3), which then computes 3 * 2. Write the three calls on paper as a stack and cross them off from the top as each one returns. Your prints looked odd because the multiplication only happens after the inner call comes back.",
      explainBack: "each call waits for the inner one, then uses its return value"
    },
    {
      id: "a2",
      course: "DSA",
      title: "Why is O(n) not O(2n)?",
      level: "basic",
      tags: ["Complexity"],
      text: "Stuck: my loop goes over the list twice. sir said it is O(n) but 2n is bigger than n\nTried: put in n = 1000 and n = 2000, the two counts are clearly different",
      reply: "Big-O ignores constant factors on purpose. O(2n) and O(n) describe the same set of functions, since the definition f(n) <= c*g(n) lets you choose c = 2. It tells you how the cost grows, and both double when n doubles. The factor 2 is still real if you time the code, it just is not what Big-O tracks.",
      explainBack: "big-O ignores constant factors; both double when n doubles"
    },
    {
      id: "a3",
      course: "DSA",
      title: "Why does my recursive binary search sometimes never stop?",
      level: "core",
      tags: ["Recursion", "Off-by-one"],
      text: "Stuck: search(arr, lo, hi) calls itself with mid as the new lo. it works on most inputs but hangs when the target is the last element\nTried: added prints, lo and hi stay the same forever",
      reply: "When hi = lo + 1, mid = (lo + hi) // 2 equals lo, so search(arr, mid, hi) is exactly the call you just made and the range never shrinks. You have already compared arr[mid], so the next range can leave it out. Do lo = 2, hi = 3 by hand and write down the new range, then check that every recursive call has a strictly smaller range than its parent.",
      explainBack: "mid is already checked, so the next range must skip it or it never shrinks"
    },
    {
      id: "a4",
      course: "Real Analysis",
      title: "What is the difference between sup and max?",
      level: "basic",
      tags: ["Sup/Inf"],
      text: "Stuck: the set (0,1) has sup 1 but sir says it has no max. isn't 1 the biggest?\nTried: tried to list the largest element and kept getting 0.9, 0.99, 0.999",
      reply: "The sup is the least upper bound and does not have to belong to the set. A max has to be an element of the set. Here 1 is an upper bound and nothing smaller works, but 1 is not in (0,1). To see there is no max, take any x in the set and look at (x + 1)/2, which is also in the set and larger.",
      explainBack: "sup is the smallest upper bound, max has to actually be in the set"
    },
    {
      id: "a5",
      course: "Real Analysis",
      title: "In an epsilon-delta proof, who chooses delta?",
      level: "basic",
      tags: ["Epsilon-delta"],
      text: "Stuck: in the proof that lim of 2x + 1 at x = 2 is 5, we write \"choose delta = eps/2\" before showing anything. it feels like cheating\nTried: worked backwards from |f(x) - 5| < eps and got |x - 2| < eps/2",
      reply: "That is how it is usually done. The backwards work is scratch paper to find a delta, and the written proof then runs forwards. Epsilon is given first and delta is allowed to depend on it. If |x - 2| < eps/2, then |2x + 1 - 5| = 2|x - 2| < eps. Try eps = 0.1 and see which delta you get.",
      explainBack: "eps comes first, then delta is chosen so |f(x) - L| < eps follows"
    },
    {
      id: "a6",
      course: "Real Analysis",
      title: "How do I show x/n does not converge uniformly on R?",
      level: "core",
      tags: ["Uniform convergence"],
      text: "Stuck: f_n(x) = x/n goes to 0 pointwise on R. i need to show the convergence is not uniform but i only know how to fix x\nTried: fixed x = 5 and the difference goes to 0 as n grows",
      reply: "Uniform convergence needs sup over x of |f_n(x) - 0| to go to 0, so fixing x only tests pointwise behaviour. To break it, find an eps and, for every n, some x_n with |f_n(x_n)| >= eps. Since x can be as large as you like, let x_n depend on n and compute f_n(x_n). Check that your eps does not depend on n.",
      explainBack: "to break uniform, pick a point that moves with n so the gap stays big"
    },
    {
      id: "a7",
      course: "Linear Algebra",
      title: "What does span actually mean?",
      level: "basic",
      tags: ["Span"],
      text: "Stuck: notes say span{v1, v2} is all linear combinations. all of what? that sounds infinite\nTried: plugged in a few numbers for the scalars",
      reply: "Span is the set of every vector you can build as a*v1 + b*v2 for any real a and b, so yes it is infinite. In R^3, one nonzero vector spans a line through the origin and two independent vectors span a plane through the origin. To test whether w is in the span, ask whether a*v1 + b*v2 = w has a solution, which is a linear system you can row reduce.",
      explainBack: "span is everything you can reach by scaling and adding the vectors"
    },
    {
      id: "a8",
      course: "Linear Algebra",
      title: "Why must an eigenvector be nonzero?",
      level: "basic",
      tags: ["Eigenvalues"],
      text: "Stuck: A times the zero vector equals lambda times the zero vector for every lambda, so zero seems to satisfy the definition\nTried: checked it on a diagonal matrix",
      reply: "That is exactly why the definition excludes it. If 0 counted, every number would be an eigenvalue of every matrix and the definition would say nothing. The requirement is a nonzero v with Av = lambda v. Note that lambda = 0 is allowed as an eigenvalue, it means A sends some nonzero vector to 0.",
      explainBack: "zero works for any lambda so it is excluded; lambda = 0 is still allowed"
    },
    {
      id: "a9",
      course: "Linear Algebra",
      title: "Why are invertible, det not 0 and rank n the same condition?",
      level: "core",
      tags: ["Invertibility", "Rank"],
      text: "Stuck: sir said A is invertible iff det(A) is not 0 iff the columns are independent iff rank is n. i can't see why these are all the same fact\nTried: checked a 2x2 example where ad - bc = 0 and the columns were multiples",
      reply: "Start from Ax = 0. If the columns are dependent, some nonzero x gives Ax = 0, so A flattens a direction to zero and that cannot be undone. That means no inverse and rank below n. The determinant measures how A scales volume, and flattening a direction makes that volume 0. In your 2x2 case the unit square lands on a line segment with area 0.",
      explainBack: "dependent columns flatten a direction to 0, so no inverse and det is 0"
    },
    {
      id: "a10",
      course: "Design Thinking",
      title: "What is the difference between an observation and an insight?",
      level: "basic",
      tags: ["Insights"],
      text: "Stuck: our notes say \"students eat alone at the canteen\". my teammate calls that an insight, i think it is just what we saw\nTried: reread the class slides, still not clear",
      reply: "An observation is what you saw or heard. An insight explains why it happens, usually by joining an observation with a motivation or a tension, for example students eat alone because they do not want to ask strangers to sit with them. A quick test is whether someone can still ask \"why?\" about your statement. If they can, it is probably still an observation.",
      explainBack: "an observation is what happened, an insight is why it happens"
    },
    {
      id: "a11",
      course: "Design Thinking",
      title: "Should I group sticky notes by person or by theme?",
      level: "basic",
      tags: ["Affinity mapping"],
      text: "Stuck: we have about 60 sticky notes from interviews and started grouping them by who said them\nTried: made one pile per interviewee, now each pile has a bit of everything",
      reply: "Group by what the notes are about, not by who said them. The point of affinity mapping is to see patterns across people, which per-person piles hide. Put similar notes together, then give each cluster a short sentence as a name. Keep notes that fit nowhere on the side, since a single odd note can still be useful later.",
      explainBack: "cluster by theme across people, then name each cluster with a sentence"
    },
    {
      id: "a12",
      course: "Design Thinking",
      title: "When is an HMW question too narrow?",
      level: "core",
      tags: ["HMW"],
      text: "Stuck: mine is \"How might we add a reminder app for lab submissions?\" and the TA said too narrow. it is specific, which i thought was good\nTried: removed the word app and it still felt narrow",
      reply: "Specific is fine here. The problem is that \"add a reminder app\" already contains the solution. Go back to the need behind it, for example \"How might we help students keep track of deadlines across courses?\" As a check, see whether you can think of five quite different ideas for your HMW. If every idea collapses into one, it is too narrow.",
      explainBack: "if my HMW already names the solution it is too narrow, so ask for the need"
    }
  ],

  similar: ["a1", "a3"],

  helpedBefore: [
    {
      title: "Why does my loop skip the last element?",
      course: "DSA",
      line: "range(len(a)) already covers every index, so my minus 1 was dropping the last one",
      when: "Last week"
    }
  ],

  topics: {
    "DSA": [
      { topic: "Base cases in recursion", count: 11 },
      { topic: "Off-by-one errors", count: 8 },
      { topic: "Heap vs sorted array", count: 6 },
      { topic: "Choosing BFS or DFS", count: 4 }
    ],
    "Real Analysis": [
      { topic: "Uniform vs pointwise convergence", count: 9 },
      { topic: "What \"for all epsilon\" means", count: 7 },
      { topic: "Sup vs max", count: 5 },
      { topic: "Proving a sequence is Cauchy", count: 3 }
    ],
    "Linear Algebra": [
      { topic: "Rank and invertibility", count: 10 },
      { topic: "Span vs independence", count: 6 },
      { topic: "Finding eigenvalues", count: 4 },
      { topic: "What an eigenvector is", count: 2 }
    ],
    "Design Thinking": [
      { topic: "Writing a POV statement", count: 8 },
      { topic: "HMW too broad or too narrow", count: 6 },
      { topic: "Insight vs observation", count: 3 }
    ]
  },

  demo: {
    course: "DSA",
    text: "Goal: write sum(list) recursively for the lab\nStuck: i get the call on the rest of the list. i don't get why it needs a separate line for the empty list\nTried: removed that line and ran it. python gave a RecursionError\nGuess: maybe it never knows when to stop?",
    title: "Why does sum(list) need a line for the empty list?",
    reply: "Trace sum([3]) by hand. It should add 3 to sum of the rest, and the rest is []. What does your code do when it receives []? Run your version without that line and see which call keeps repeating.",
    explainBack: "the empty list returns 0, so the calls finally stop there",
    aiAnswer: [
      "sum(lst) adds the first item to the sum of the rest of the list.",
      "The rest of the list is a shorter list, so the same idea applies to it again.",
      "Each call works on a list one item shorter, so the calls eventually reach an empty list.",
      "The base case says the sum of an empty list is 0, so that call returns without making another call.",
      "Once the base case returns, each waiting call adds its first item to the value it received, and the totals add up on the way back."
    ]
  }
};
