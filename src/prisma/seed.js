import "dotenv/config";
import { db, connectDB, disconnectDB } from "../config/db.js";

const creatorId = process.env.CREATOR_ID;

const movies = [
    {
        title: "The Matrix",
        overview: "A computer hacker learns about the true nature of reality.",
        releaseYear: 1999,
        genres: ["Action", "Sci-Fi"],
        runtime: 136,
        posterUrl: "http://example.com/matrix.jpg",
        createdBy: creatorId,
    },
    {
        title: "Inception",
        overview: "A thief who steals corporate secrets through dream-sharing is offered a chance to have his criminal history erased.",
        releaseYear: 2010,
        genres: ["Action", "Sci-Fi", "Thriller"],
        runtime: 148,
        posterUrl: "http://example.com/inception.jpg",
        createdBy: creatorId,
    },
    {
        title: "Interstellar",
        overview: "A team of explorers travels through a wormhole in search of a new home for humanity.",
        releaseYear: 2014,
        genres: ["Adventure", "Drama", "Sci-Fi"],
        runtime: 169,
        posterUrl: "http://example.com/interstellar.jpg",
        createdBy: creatorId,
    },
    {
        title: "The Dark Knight",
        overview: "Batman faces the Joker, a criminal mastermind who plunges Gotham into chaos.",
        releaseYear: 2008,
        genres: ["Action", "Crime", "Drama"],
        runtime: 152,
        posterUrl: "http://example.com/dark-knight.jpg",
        createdBy: creatorId,
    },
    {
        title: "Fight Club",
        overview: "An insomniac office worker and a soap salesman form an underground fight club.",
        releaseYear: 1999,
        genres: ["Drama", "Thriller"],
        runtime: 139,
        posterUrl: "http://example.com/fight-club.jpg",
        createdBy: creatorId,
    },
    {
        title: "Pulp Fiction",
        overview: "The lives of two hitmen, a boxer and a pair of diner robbers intertwine in four tales of violence.",
        releaseYear: 1994,
        genres: ["Crime", "Drama"],
        runtime: 154,
        posterUrl: "http://example.com/pulp-fiction.jpg",
        createdBy: creatorId,
    },
    {
        title: "The Shawshank Redemption",
        overview: "Two imprisoned men bond over decades, finding solace and eventual redemption.",
        releaseYear: 1994,
        genres: ["Drama"],
        runtime: 142,
        posterUrl: "http://example.com/shawshank.jpg",
        createdBy: creatorId,
    },
    {
        title: "Parasite",
        overview: "A poor family schemes to become employed by a wealthy household with unexpected consequences.",
        releaseYear: 2019,
        genres: ["Drama", "Thriller"],
        runtime: 132,
        posterUrl: "http://example.com/parasite.jpg",
        createdBy: creatorId,
    },
    {
        title: "Spirited Away",
        overview: "A young girl wanders into a world of spirits and must work in a bathhouse to free her parents.",
        releaseYear: 2001,
        genres: ["Animation", "Adventure", "Fantasy"],
        runtime: 125,
        posterUrl: "http://example.com/spirited-away.jpg",
        createdBy: creatorId,
    },
    {
        title: "Blade Runner 2049",
        overview: "A young blade runner uncovers a secret that could plunge what is left of society into chaos.",
        releaseYear: 2017,
        genres: ["Sci-Fi", "Drama", "Mystery"],
        runtime: 164,
        posterUrl: "http://example.com/blade-runner-2049.jpg",
        createdBy: creatorId,
    },
    {
        title: "Everything Everywhere All at Once",
        overview: "A laundromat owner is swept into a multiversal adventure she alone can stop.",
        releaseYear: 2022,
        genres: ["Action", "Adventure", "Comedy"],
        runtime: 139,
        posterUrl: "http://example.com/eeaao.jpg",
        createdBy: creatorId,
    },
];

const seed = async () => {
    if (!creatorId) {
        throw new Error("CREATOR_ID is missing from your .env file");
    }

    await connectDB();

    try {
        for (const movie of movies) {
            const existing = await db.orm.public.Movie.where((m) =>
                m.title.eq(movie.title),
            ).first();

            if (existing) {
                console.log(`Skipped (already exists): ${movie.title}`);
                continue;
            }

            await db.orm.public.Movie.create(movie);
            console.log(`Created: ${movie.title}`);
        }

        console.log("Seeding finished");
    } finally {
        await disconnectDB();
    }
};

seed().catch((error) => {
    console.error("Seeding failed:", error.message);
    process.exit(1);
});
