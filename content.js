// Edit the story copy, bucket-list defaults, and personal notes here.
// Important dates, photo paths, and music are in config.js.
const CONTENT = {
  names: { boyfriend: "Adam", girlfriend: "Hanah" },
  nicknames: ["Baby", "Sayang", "Manja", "My Love", "My Everything", "My Pretty Girl", "Kesayangan", "My Favourite Person"],
  wrapped: [
    { title: "Our 2026 Wrapped", copy: "Two people. One unexpected love story.", kind: "cover" },
    { title: "20 June 2026", copy: "The day we officially became us.", photo: "firstDate", label: "The day we became us" },
    { title: "And just like that…", copy: "And somehow, I still haven't had enough of you.", kind: "duration" },
    { title: "Six months together.", copy: "Countless memories.", extra: "And a whole lot of being manja.", photo: "sixMonths", label: "Six months of us" },
    { title: "A very serious ranking", copy: "Ranking based on absolutely no scientific research.", kind: "nicknames" },
    { title: "Arguments survived", copy: "Enough to help us understand each other better.", extra: "Random conversations|Too many to count.|Times I missed you|Probably more than you realise.", kind: "stats" },
    { title: "My favourite person of 2026", copy: "Competition wasn't even close.", photo: "favouritePictureOfHer", label: "My favourite person" },
    { title: "Out of everyone I could've met this year...", copy: "I'm glad it was you.", kind: "closing" }
  ],
  memories: [
    { photo: "favouritePictureOfHer", title: "My favourite picture of you.", note: "I could look at this picture a hundred times and still smile." },
    { photo: "favouritePictureOfUs", title: "My favourite picture of us.", note: "Two people who somehow found their way to each other." },
    { photo: "favouriteMoment", title: "A moment I wish I could relive.", note: "If I could pause time, I think I would've stopped it right here." },
    { photo: "prettiestSmile", title: "That smile.", note: "The exact reason I made this whole website." },
    { photo: "funniestMemory", title: "Us being us.", note: "Thank you for being someone I can be completely ridiculous with." },
    { photo: "unexpectedMemory", title: "An unexpected memory.", note: "Sometimes the most ordinary moments become the ones we remember most." },
    { photo: "happiestMoment", title: "My happy place.", note: "Sometimes home is a person." },
    { photo: "specialMemory", title: "A memory worth keeping.", note: "One day, I hope we look back at this and laugh about how young we were." }
  ],
  gallery: [
    "gallery01", "gallery02", "gallery03", "gallery04", "gallery05",
    "gallery06", "gallery07", "gallery08", "gallery09", "gallery10"
  ],
  lanterns: [
    { burden: "Misunderstandings", release: "Let's learn to understand each other better." },
    { burden: "Unnecessary arguments", release: "Let's remember that we're on the same team." },
    { burden: "Overthinking", release: "Let's replace our worries with honesty and reassurance." },
    { burden: "Unspoken feelings", release: "Let's say the things we sometimes keep inside." },
    { burden: "The times we hurt each other", release: "Let's forgive, learn and become better for each other." }
  ],
  // Edit the starter checklist here; items added in the browser stay local to that browser.
  bucketList: [
    "Watch a sunrise together", "Watch a sunset together", "Go on a spontaneous road trip", "Have a picnic date",
    "Take cute photobooth pictures", "Cook something together", "Go cafe hopping", "Have a matching outfit date",
    "Exchange handwritten love letters", "Try something completely new", "Have a movie marathon",
    "Go somewhere we've never been", "Make a funny vlog together", "Celebrate our first anniversary",
    "Create our own photo album", "Have a proper fancy dinner date", "Buy each other flowers",
    "Make another unexpected memory", "Achieve something we're proud of", "End another year together"
  ],
  allDone: "Looks like we'll need another year for more adventures, sayang.",
  // Edit each month's promise and its longer personal note here.
  promises: [
    { month: "January", promise: "I promise to communicate better and make you feel heard.", note: "When something is on your mind, I want you to know there is room for all of it with me. I'll listen with care, ask instead of assume, and make sure your feelings never have to compete with my pride." },
    { month: "February", promise: "I promise to keep finding little ways to make you feel loved.", note: "Not only on special dates, but in the small everyday ways too: a thoughtful message, a remembered detail, and the steady reminder that I choose you." },
    { month: "March", promise: "I promise to be more patient, especially when things become difficult.", note: "We are on the same side, even when a day is hard. I will slow down, give us room to breathe, and meet the difficult moments with gentleness." },
    { month: "April", promise: "I promise to support your dreams and celebrate your achievements.", note: "Your hopes matter to me because they matter to you. I'll cheer for every brave beginning and every quiet milestone along the way." },
    { month: "May", promise: "I promise to appreciate the little things you do for me.", note: "The small kindnesses are never small to me. I want to notice them, thank you properly, and never let familiarity make me take your heart for granted." },
    { month: "June", promise: "I promise to celebrate how far we've come and remember where we started.", note: "From 20 June 2026 to every day still ahead: I'll keep making room for our story, our laughter, and the people we are becoming." },
    { month: "July", promise: "I promise to make time for us, even when life gets busy.", note: "You deserve more than whatever time is left over. I'll keep showing up with intention and protecting the little moments that belong to us." },
    { month: "August", promise: "I promise to listen to understand you, even when we disagree.", note: "I don't need us to see every little thing the same way. I do want to hear your heart, respect your view, and find a kinder way through it together." },
    { month: "September", promise: "I promise to grow alongside you and become someone you can be proud of.", note: "I want to keep learning, owning my mistakes, and turning good intentions into actions. We can grow as ourselves and still grow together." },
    { month: "October", promise: "I promise to never take your presence in my life for granted.", note: "You are not an ordinary part of my life. I'll remember how lucky I am to share the ordinary days with you, too." },
    { month: "November", promise: "I promise to keep finding reasons to make you smile.", note: "Even a tiny laugh can change a whole day. I'll keep collecting silly jokes, sweet surprises, and all the little things that feel like us." },
    { month: "December", promise: "I promise to look back at another year together and be grateful that it's still you.", note: "When this year becomes another memory, I hope we can look at all we learned and all we loved. Thank you for continuing to choose this with me." }
  ],
  // Edit the complete New Year's letter here; line breaks are preserved on the page.
  loveLetter: `Dear Hanah,

Or should I say baby, sayang, manja, my pretty girl, or whatever nickname I decide to call you today.

Happy New Year, my love.

Out of everything that happened in 2026, meeting you and having you become such an important part of my life will always be one of my favourite things about this year.

When 2026 started, I never imagined that I would be ending it with someone like you.

Someone I could share my random thoughts with, someone I could annoy whenever I wanted, someone I could miss even after just seeing them, and someone who slowly became such a big part of my everyday life.

Thank you for being part of my happiness, for putting up with my nonsense, for being patient with me and for loving me in your own little ways.

I know there were moments when I could have been a better boyfriend. There were probably times when I made you upset, disappointed you or failed to understand how you felt.

For those moments, I'm genuinely sorry.

There are still so many things I need to learn, and I hope this new year gives me the opportunity to show you how much you mean to me through my actions.

I want to become someone who makes you feel safe, appreciated, understood and loved.

I hope 2027 is kind to you.

I hope you achieve the things you've been working towards. I hope you discover new things about yourself, find happiness in the smallest moments and become the person you've always wanted to be.

I hope you learn to see yourself the way I see you.

And somewhere along that journey, I hope I get to hold your hand through it all.

I don't know everything that 2027 has planned for us. There will probably be difficult days, disagreements, busy schedules and moments when things don't go according to plan.

But I hope that through everything, we continue choosing each other.

I want more of our random conversations, our stupid jokes, our little arguments, our unexpected adventures and even the ordinary days when we're doing absolutely nothing.

As long as it's with you.

Thank you for being my baby, my sayang, my manja, my favourite person and everything in between.

You were one of the most beautiful things that happened to me in 2026.

And I'm so happy that I get to bring you into another year with me.

Happy New Year, Hanah.

I love you so much, my pretty girl.

Always yours,
Adam ♡`,
  // Edit the letter revealed by the time capsule here; line breaks are preserved on the page.
  capsuleLetter: `Dear future Adam and Hanah,

If you're reading this together, then we've made it through another year.

How are we doing?

Did we manage to complete our bucket list?

Did we celebrate our first anniversary the way we imagined?

Did we grow into better versions of ourselves?

I wonder how many things have changed since the day I wrote this.

I wonder how many new memories we've created, how many more nicknames we've given each other and how many times we've laughed until our stomachs hurt.

Whatever happened throughout this year, I hope we've continued learning how to love each other better.

And if you're both sitting together reading this right now, please do something for me.

Look at each other.

Smile.

And remember that once upon a time, there was a boy who sat in front of his laptop creating a little website because he wanted to make his favourite girl happy.

I hope he still does.

With love,
Adam from 2026 ♡`,
  shootingStar: "People usually make wishes when they see a shooting star.|I think mine already came true.",
  moon: "Even on the nights when we're apart, we're still looking at the same moon, sayang.",
  footerSecret: "Hi baby, you found another secret.|Remember when I made you a whole website for our six-month anniversary?|Apparently, I haven't learned my lesson because here I am making another one HAHAHA.|I hope you're smiling right now.|Because that's still my favourite reason to do all of this.|I love you, manja.",
  dateCode: "200626",
  // Set all event timestamps here using an explicit Kuala Lumpur +08:00 offset.
  milestones: {
    relationship: "2026-06-20T00:00:00+08:00",
    sixMonths: "2026-12-20T00:00:00+08:00",
    newYear: "2027-01-01T00:00:00+08:00",
    firstAnniversary: "2027-06-20T00:00:00+08:00",
    capsule: "2027-12-31T00:00:00+08:00"
  }
};
