
import React, { useState, useEffect } from 'react';
import { Heart, Search, Home, Bookmark, Film, Sun, Moon, Palette, ArrowLeft, Star, Calendar, Clock } from 'lucide-react';

const API_KEY = '6cbd4a1b914522a21cca2f2ccac3727c'; 
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/w500';
const BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';

const THEMES = {
  dark: {
    bg: 'bg-gray-900',
    card: 'bg-gray-800',
    text: 'text-white',
    textSec: 'text-gray-300',
    border: 'border-gray-700',
    hover: 'hover:bg-gray-700'
  },
  light: {
    bg: 'bg-gray-100',
    card: 'bg-white',
    text: 'text-gray-900',
    textSec: 'text-gray-600',
    border: 'border-gray-300',
    hover: 'hover:bg-gray-50'
  },
  blue: {
    bg: 'bg-blue-950',
    card: 'bg-blue-900',
    text: 'text-blue-50',
    textSec: 'text-blue-200',
    border: 'border-blue-800',
    hover: 'hover:bg-blue-800'
  }
};

export default function App() {
  const [page, setPage] = useState('home');
  const [theme, setTheme] = useState('dark');
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [movies, setMovies] = useState({
    recent: [],
    top: [],
    topRated: []
  });
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [genreMovies, setGenreMovies] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [movieDetails, setMovieDetails] = useState(null);
  const [similarMovies, setSimilarMovies] = useState([]);
  const [reviews, setReviews] = useState([]);

  const t = THEMES[theme];

  useEffect(() => {
    if (page === 'home') {
      fetchHomeMovies();
    } else if (page === 'genres') {
      fetchGenres();
    }
  }, [page]);

  useEffect(() => {
    if (selectedMovie) {
      fetchMovieDetails(selectedMovie);
    }
  }, [selectedMovie]);

  const fetchHomeMovies = async () => {
    setLoading(true);
    try {
      const [recentRes, topRes, topRatedRes] = await Promise.all([
        fetch(`${BASE_URL}/movie/now_playing?api_key=${API_KEY}`),
        fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}`),
        fetch(`${BASE_URL}/movie/top_rated?api_key=${API_KEY}`)
      ]);

      const recent = await recentRes.json();
      const top = await topRes.json();
      const topRated = await topRatedRes.json();

      setMovies({
        recent: recent.results?.slice(0, 10) || [],
        top: top.results?.slice(0, 10) || [],
        topRated: topRated.results?.slice(0, 10) || []
      });
    } catch (error) {
      console.error('Error fetching movies:', error);
    }
    setLoading(false);
  };

  const fetchGenres = async () => {
    try {
      const res = await fetch(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}`);
      const data = await res.json();
      setGenres(data.genres || []);
      if (data.genres?.length > 0 && !selectedGenre) {
        setSelectedGenre(data.genres[0].id);
        fetchGenreMovies(data.genres[0].id);
      }
    } catch (error) {
      console.error('Error fetching genres:', error);
    }
  };

  const fetchGenreMovies = async (genreId) => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}`);
      const data = await res.json();
      setGenreMovies(data.results || []);
    } catch (error) {
      console.error('Error fetching genre movies:', error);
    }
    setLoading(false);
  };

  const fetchMovieDetails = async (movieId) => {
    setLoading(true);
    try {
      const [detailsRes, similarRes, reviewsRes] = await Promise.all([
        fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}`),
        fetch(`${BASE_URL}/movie/${movieId}/similar?api_key=${API_KEY}`),
        fetch(`${BASE_URL}/movie/${movieId}/reviews?api_key=${API_KEY}`)
      ]);

      const details = await detailsRes.json();
      const similar = await similarRes.json();
      const reviewsData = await reviewsRes.json();

      setMovieDetails(details);
      setSimilarMovies(similar.results?.slice(0, 10) || []);
      setReviews(reviewsData.results?.slice(0, 5) || []);
    } catch (error) {
      console.error('Error fetching movie details:', error);
    }
    setLoading(false);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${searchQuery}`);
      const data = await res.json();
      setSearchResults(data.results || []);
    } catch (error) {
      console.error('Error searching movies:', error);
    }
    setLoading(false);
  };

  const toggleFavorite = (movie) => {
    setFavorites(prev => {
      const exists = prev.find(m => m.id === movie.id);
      if (exists) {
        return prev.filter(m => m.id !== movie.id);
      }
      return [...prev, movie];
    });
  };

  const isFavorite = (movieId) => {
    return favorites.some(m => m.id === movieId);
  };

  const handleMovieClick = (movieId) => {
    setSelectedMovie(movieId);
    setPage('details');
    window.scrollTo(0, 0);
  };

  const handleBackClick = () => {
    setSelectedMovie(null);
    setMovieDetails(null);
    setSimilarMovies([]);
    setReviews([]);
    setPage('home');
  };

  const MovieCard = ({ movie }) => (
    <div 
      onClick={() => handleMovieClick(movie.id)}
      className={`${t.card} rounded-lg overflow-hidden shadow-lg transition-transform hover:scale-105 cursor-pointer`}
    >
      <div className="relative">
        <img 
          src={movie.poster_path ? `${IMG_BASE}${movie.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Image'} 
          alt={movie.title}
          className="w-full h-80 object-cover"
        />
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(movie);
          }}
          className={`absolute top-2 right-2 p-2 rounded-full ${isFavorite(movie.id) ? 'bg-red-500' : 'bg-black bg-opacity-50'} transition-colors`}
        >
          <Heart className={`w-5 h-5 ${isFavorite(movie.id) ? 'fill-white' : ''} text-white`} />
        </button>
      </div>
      <div className="p-4">
        <h3 className={`${t.text} font-semibold text-lg mb-2 line-clamp-2`}>{movie.title}</h3>
        <div className="flex justify-between items-center">
          <span className={`${t.textSec} text-sm`}>{movie.release_date?.split('-')[0] || 'N/A'}</span>
          <span className="bg-yellow-500 text-black px-2 py-1 rounded text-sm font-semibold">
            ⭐ {movie.vote_average?.toFixed(1) || 'N/A'}
          </span>
        </div>
      </div>
    </div>
  );

  const MovieSection = ({ title, movies }) => (
    <div className="mb-12">
      <h2 className={`${t.text} text-2xl font-bold mb-6`}>{title}</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {movies.map(movie => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </div>
  );

  const MovieDetailsPage = () => {
    if (!movieDetails) return null;

    return (
      <div>
        {/* Back Button */}
        <button
          onClick={handleBackClick}
          className={`${t.text} ${t.hover} px-4 py-2 rounded-lg flex items-center gap-2 mb-6`}
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        {/* Backdrop & Main Info */}
        <div className="relative mb-8">
          <div className="relative h-96 rounded-lg overflow-hidden">
            <img 
              src={movieDetails.backdrop_path ? `${BACKDROP_BASE}${movieDetails.backdrop_path}` : 'https://via.placeholder.com/1920x1080?text=No+Image'}
              alt={movieDetails.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-8">
            <div className="flex gap-6 items-end">
              <img 
                src={movieDetails.poster_path ? `${IMG_BASE}${movieDetails.poster_path}` : 'https://via.placeholder.com/300x450?text=No+Image'}
                alt={movieDetails.title}
                className="w-48 rounded-lg shadow-2xl hidden md:block"
              />
              <div className="flex-1">
                <h1 className="text-white text-4xl font-bold mb-2">{movieDetails.title}</h1>
                <p className="text-gray-300 text-lg mb-4">{movieDetails.tagline}</p>
                <div className="flex flex-wrap gap-4 items-center">
                  <div className="flex items-center gap-2 text-white">
                    <Star className="w-5 h-5 fill-yellow-500 text-yellow-500" />
                    <span className="text-xl font-bold">{movieDetails.vote_average?.toFixed(1)}</span>
                    <span className="text-gray-300">({movieDetails.vote_count} votes)</span>
                  </div>
                  <div className="flex items-center gap-2 text-white">
                    <Calendar className="w-5 h-5" />
                    <span>{movieDetails.release_date}</span>
                  </div>
                  <div className="flex items-center gap-2 text-white">
                    <Clock className="w-5 h-5" />
                    <span>{movieDetails.runtime} min</span>
                  </div>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite(movieDetails);
                }}
                className={`p-3 rounded-full ${isFavorite(movieDetails.id) ? 'bg-red-500' : 'bg-black bg-opacity-50'} transition-colors`}
              >
                <Heart className={`w-6 h-6 ${isFavorite(movieDetails.id) ? 'fill-white' : ''} text-white`} />
              </button>
            </div>
          </div>
        </div>

        {/* Overview & Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <div className="lg:col-span-2">
            <h2 className={`${t.text} text-2xl font-bold mb-4`}>Overview</h2>
            <p className={`${t.textSec} text-lg leading-relaxed mb-6`}>{movieDetails.overview}</p>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className={`${t.text} font-semibold mb-2`}>Status</h3>
                <p className={t.textSec}>{movieDetails.status}</p>
              </div>
              <div>
                <h3 className={`${t.text} font-semibold mb-2`}>Budget</h3>
                <p className={t.textSec}>${movieDetails.budget?.toLocaleString() || 'N/A'}</p>
              </div>
              <div>
                <h3 className={`${t.text} font-semibold mb-2`}>Revenue</h3>
                <p className={t.textSec}>${movieDetails.revenue?.toLocaleString() || 'N/A'}</p>
              </div>
              <div>
                <h3 className={`${t.text} font-semibold mb-2`}>Original Language</h3>
                <p className={t.textSec}>{movieDetails.original_language?.toUpperCase()}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className={`${t.text} text-xl font-bold mb-4`}>Genres</h3>
            <div className="flex flex-wrap gap-2 mb-6">
              {movieDetails.genres?.map(genre => (
                <span key={genre.id} className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm">
                  {genre.name}
                </span>
              ))}
            </div>

            <h3 className={`${t.text} text-xl font-bold mb-4`}>Production Companies</h3>
            <div className="space-y-2">
              {movieDetails.production_companies?.slice(0, 5).map(company => (
                <p key={company.id} className={t.textSec}>{company.name}</p>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews */}
        {reviews.length > 0 && (
          <div className="mb-12">
            <h2 className={`${t.text} text-2xl font-bold mb-6`}>Reviews</h2>
            <div className="space-y-4">
              {reviews.map(review => (
                <div key={review.id} className={`${t.card} p-6 rounded-lg`}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                      {review.author.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className={`${t.text} font-semibold`}>{review.author}</h4>
                      <p className={`${t.textSec} text-sm`}>
                        {new Date(review.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    {review.author_details?.rating && (
                      <div className="ml-auto flex items-center gap-1 bg-yellow-500 text-black px-2 py-1 rounded">
                        <Star className="w-4 h-4 fill-black" />
                        <span className="font-semibold">{review.author_details.rating}</span>
                      </div>
                    )}
                  </div>
                  <p className={`${t.textSec} line-clamp-4`}>{review.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Similar Movies */}
        {similarMovies.length > 0 && (
          <div>
            <h2 className={`${t.text} text-2xl font-bold mb-6`}>Similar Movies</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {similarMovies.map(movie => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`${t.bg} min-h-screen`}>
      {/* Navbar */}
      <nav className={`${t.card} ${t.border} border-b sticky top-0 z-50`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <h1 className={`${t.text} text-2xl font-bold cursor-pointer`} onClick={() => setPage('home')}>MovieHub</h1>
              <div className="hidden md:flex space-x-6">
                <button
                  onClick={() => setPage('home')}
                  className={`${page === 'home' ? t.text : t.textSec} ${t.hover} px-3 py-2 rounded flex items-center gap-2`}
                >
                  <Home className="w-5 h-5" />
                  Home
                </button>
                <button
                  onClick={() => setPage('favorites')}
                  className={`${page === 'favorites' ? t.text : t.textSec} ${t.hover} px-3 py-2 rounded flex items-center gap-2`}
                >
                  <Bookmark className="w-5 h-5" />
                  Favorites
                </button>
                <button
                  onClick={() => setPage('genres')}
                  className={`${page === 'genres' ? t.text : t.textSec} ${t.hover} px-3 py-2 rounded flex items-center gap-2`}
                >
                  <Film className="w-5 h-5" />
                  Genres
                </button>
                <button
                  onClick={() => setPage('search')}
                  className={`${page === 'search' ? t.text : t.textSec} ${t.hover} px-3 py-2 rounded flex items-center gap-2`}
                >
                  <Search className="w-5 h-5" />
                  Search
                </button>
              </div>
            </div>
            
            <div className="relative">
              <button
                onClick={() => setShowThemeMenu(!showThemeMenu)}
                className={`${t.textSec} ${t.hover} p-2 rounded`}
              >
                <Palette className="w-6 h-6" />
              </button>
              {showThemeMenu && (
                <div className={`absolute right-0 mt-2 ${t.card} ${t.border} border rounded-lg shadow-lg p-2 w-40`}>
                  <button
                    onClick={() => { setTheme('dark'); setShowThemeMenu(false); }}
                    className={`${t.text} ${t.hover} w-full px-4 py-2 rounded flex items-center gap-2`}
                  >
                    <Moon className="w-4 h-4" />
                    Dark
                  </button>
                  <button
                    onClick={() => { setTheme('light'); setShowThemeMenu(false); }}
                    className={`${t.text} ${t.hover} w-full px-4 py-2 rounded flex items-center gap-2`}
                  >
                    <Sun className="w-4 h-4" />
                    Light
                  </button>
                  <button
                    onClick={() => { setTheme('blue'); setShowThemeMenu(false); }}
                    className={`${t.text} ${t.hover} w-full px-4 py-2 rounded flex items-center gap-2`}
                  >
                    <Palette className="w-4 h-4" />
                    Blue
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading && page !== 'details' && (
          <div className={`${t.text} text-center py-20 text-xl`}>Loading...</div>
        )}

        {/* Movie Details Page */}
        {page === 'details' && <MovieDetailsPage />}

        {/* Home Page */}
        {page === 'home' && !loading && (
          <div>
            <MovieSection title="Recently Released" movies={movies.recent} />
            <MovieSection title="Top Movies" movies={movies.top} />
            <MovieSection title="Top Rated" movies={movies.topRated} />
          </div>
        )}

        {/* Favorites Page */}
        {page === 'favorites' && (
          <div>
            <h2 className={`${t.text} text-3xl font-bold mb-6`}>My Favorites</h2>
            {favorites.length === 0 ? (
              <p className={`${t.textSec} text-center py-20 text-xl`}>No favorites yet. Start adding some!</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {favorites.map(movie => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Genres Page */}
        {page === 'genres' && (
          <div>
            <h2 className={`${t.text} text-3xl font-bold mb-6`}>Browse by Genre</h2>
            <div className="flex flex-wrap gap-3 mb-8">
              {genres.map(genre => (
                <button
                  key={genre.id}
                  onClick={() => {
                    setSelectedGenre(genre.id);
                    fetchGenreMovies(genre.id);
                  }}
                  className={`px-4 py-2 rounded-full transition-colors ${
                    selectedGenre === genre.id
                      ? 'bg-blue-600 text-white'
                      : `${t.card} ${t.text} ${t.hover}`
                  }`}
                >
                  {genre.name}
                </button>
              ))}
            </div>
            {!loading && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {genreMovies.map(movie => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Search Page */}
        {page === 'search' && (
          <div>
            <h2 className={`${t.text} text-3xl font-bold mb-6`}>Search Movies</h2>
            <div className="mb-8">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Search for movies..."
                  className={`${t.card} ${t.text} ${t.border} border flex-1 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
                <button
                  onClick={handleSearch}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Search className="w-5 h-5" />
                  Search
                </button>
              </div>
            </div>
            {searchResults.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {searchResults.map(movie => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
            )}
            {searchQuery && searchResults.length === 0 && !loading && (
              <p className={`${t.textSec} text-center py-20 text-xl`}>No results found</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}