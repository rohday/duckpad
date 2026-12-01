window.DUCKPAD_SOCIAL = {
  ducks: [
    { id: "d1", name: "Sir Quacksalot", color: "yellow", acc: "gradcap", ta: false, year: "third-year", available: true, courses: ["DSA"], status: "free till 11, good at recursion and DP", limit: 2 },
    { id: "d2", name: "Professor Puddles", color: "white", acc: "glasses", ta: true, year: "PG", available: false, courses: [], status: "", limit: 1 },
    { id: "d3", name: "Bill Nye the Duck", color: "sky", acc: "glasses", ta: false, year: "third-year", available: true, courses: ["Real Analysis", "Linear Algebra"], status: "free after 9, epsilon proofs and rank stuff", limit: 2 },
    { id: "d4", name: "Quackie Chan", color: "orange", acc: "headphones", ta: false, year: "second-year", available: false, courses: [], status: "", limit: 1 },
    { id: "d5", name: "Duck Norris", color: "grey", acc: "cap", ta: false, year: "first-year", available: false, courses: [], status: "", limit: 1 },
    { id: "d6", name: "Waddles McGee", color: "yellow", acc: "beanie", ta: false, year: "second-year", available: true, courses: ["DSA", "Design Thinking"], status: "around till 10, bfs, dfs and heaps are fine", limit: 1 },
    { id: "d7", name: "Quack Sparrow", color: "white", acc: "bandana", ta: true, year: "PG", available: false, courses: [], status: "", limit: 1 },
    { id: "d8", name: "Drake Mallard", color: "mint", acc: "headphones", ta: false, year: "second-year", available: true, courses: ["Linear Algebra"], status: "free tonight, rank and eigenvalues are ok", limit: 2 },
    { id: "d9", name: "Puddle Jumper", color: "pink", acc: "bow", ta: false, year: "first-year", available: false, courses: [], status: "", limit: 1 },
    { id: "d10", name: "Count Quackula", color: "grey", acc: "none", ta: false, year: "third-year", available: true, courses: ["Real Analysis"], status: "up till midnight, sequences and series", limit: 3 },
    { id: "d11", name: "Ducktor Strange", color: "orange", acc: "glasses", ta: true, year: "PG", available: false, courses: [], status: "", limit: 1 },
    { id: "d12", name: "Eggbert Einstein", color: "yellow", acc: "bandana", ta: false, year: "second-year", available: false, courses: [], status: "", limit: 1 },
    { id: "d13", name: "Fowl Play", color: "pink", acc: "gradcap", ta: false, year: "fourth-year", available: true, courses: ["Design Thinking", "DSA"], status: "free till 10, can look at HMW and personas", limit: 2 },
    { id: "d14", name: "Beaky Blinders", color: "mint", acc: "beanie", ta: false, year: "third-year", available: false, courses: [], status: "", limit: 1 }
  ],

  helperId: "d1",

  askerDuck: { name: "Bubbles McQuack", color: "sky", acc: "beanie" },

  threads: {
    "b1": [
      { duck: "d4", text: "yes, think of it as a game. someone hands you any epsilon and you have to come up with an N that works for it. so N is allowed to depend on epsilon", ago: "2 h" },
      { duck: "d9", text: "so for 1/n a smaller epsilon just means a bigger N? that's how i read the example in the notes", ago: "1 h" },
      { duck: "d2", text: "Yes. The structure is: (1) someone picks any eps > 0, (2) you choose N, which may depend on eps, (3) you must show |a_n - L| < eps for every n >= N. For 1/n, any N > 1/eps works.", ago: "40 min" }
    ],
    "b2": [
      { duck: "d7", text: "Pointwise limit 0 is correct, but that does not settle uniform. Uniform asks about the largest value of |f_n(x) - 0| over all x at once, for each n. Try looking at x very close to 1 while n is fixed.", ago: "25 min" },
      { duck: "d12", text: "same doubt, i also fixed x = 1/2 and got stuck there. does it matter that 1 is not in the interval?", ago: "10 min" }
    ],
    "b3": [
      { duck: "d3", text: "that's allowed. a_m - a_n is a_m - a_(m-1) plus ... plus a_(n+1) - a_n, then use the triangle inequality. the sum is geometric so it stays below 1/2^(n-1) no matter how big m is", ago: "yesterday" },
      { duck: "d10", text: "and then you choose N so that 1/2^(N-1) < epsilon, right?", ago: "yesterday" }
    ],
    "b4": [
      { duck: "d8", text: "yes, no inverse. two pivots means one column is a combination of the others, so Ax = 0 has a nonzero solution. an inverse would force x = A^-1 * 0 = 0, which contradicts that", ago: "40 min" },
      { duck: "d14", text: "your guess is right. also det is 0 for that matrix if the question asks about it", ago: "20 min" }
    ],
    "b5": [
      { duck: "d11", text: "Columns is the right setup. Now look at your equation c1v1 + c2v2 + c3v3 = 0 and the free variable. Is c = (0, 0, 0) the only solution? Compare that with the definition of independent.", ago: "1 h" },
      { duck: "d13", text: "i had the same one. writing out the definition of independent next to my row reduced matrix helped", ago: "30 min" }
    ],
    "b6": [
      { duck: "d6", text: "bfs. it visits every cell 1 move away, then 2 moves away, and so on, so the first time you reach E is with the fewest moves. use a queue and store the distance with each cell", ago: "12 min" },
      { duck: "d14", text: "dfs can hit E through a long winding path first, that's why yours isn't always shortest. can the maze move diagonally? that changes the neighbours", ago: "5 min" }
    ],
    "b7": [],
    "b8": [
      { duck: "d4", text: "no. a min-heap only promises each parent <= its children. siblings have no order between them, so the list can look unsorted", ago: "yesterday" },
      { duck: "d3", text: "so the second smallest is always a child of the root, but the third smallest could be under either child", ago: "18 h" }
    ],
    "b9": [
      { duck: "d9", text: "your guess matches what we were told. a persona is made up from patterns across interviews, a stakeholder is anyone affected. the warden sounds like a stakeholder, so put him in the stakeholder map", ago: "yesterday" },
      { duck: "d12", text: "also the photo and hobbies are the least useful part of a persona card. goals and frustrations matter more", ago: "20 h" }
    ],
    "b10": [
      { duck: "d7", text: "\"Student life\" covers hostel, food, exams, money and more, and each needs different ideas. Go back to your POV statement, take one specific user and one need from it, and write the HMW on that need.", ago: "3 h" }
    ]
  },

  demoThreadReply: { duck: "d5", text: "i think the empty list is where it stops, but i'm not sure why that line has to return 0 and not something else. anyone know?" },

  demoChat: {
    accept: "Hi, thanks for the clear write-up, the page made it obvious where you're stuck.",
    explain: "Try tracing sum([3]) by hand: it adds 3 to the sum of the rest, and the rest is []. So sum([]) gets called, and it has to return something without calling itself again, otherwise it never stops, which is your RecursionError. What number could you add to 3 and still get 3?",
    askerReply: "oh, so sum([]) returns 0 and that's where the calls stop, and adding 0 doesn't change anything",
    meetPlace: "Library, 2nd floor",
    meetTime: "Tonight, 9:00 pm"
  },

  archiveFromChats: []
};
