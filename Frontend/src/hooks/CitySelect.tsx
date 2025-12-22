import { useEffect, useState } from "react";

interface CitySelectProps {
  onSelect: (cityName: string) => void;
}

export default function CitySelect({ onSelect }: CitySelectProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `https://api.opencagedata.com/geocode/v1/json?q=${query}&countrycode=in&limit=5&key=${
            import.meta.env.VITE_OPENCAGE_KEY
          }`
        );
        const data = await res.json();
        setSuggestions(data.results || []);
      } catch (error) {
        console.error("Error fetching cities", error);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="relative w-full">
      {/* Input */}
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setSelectedCity(null);
        }}
        placeholder="Enter city"
        className="
          w-full
          rounded-md
          border
          bg-background
          px-3
          py-2
          text-sm
          text-foreground
          placeholder:text-muted-foreground
          focus:outline-none
          focus:ring-2
          focus:ring-primary
          focus:border-primary
          transition
        "
      />

      {/* Dropdown */}
      {!selectedCity && suggestions.length > 0 && (
        <div
          className="
            absolute
            z-50
            mt-1
            w-full
            rounded-md
            border
            bg-card
            shadow-lg
            overflow-hidden
          "
        >
          {loading && (
            <div className="px-3 py-2 text-sm text-muted-foreground">
              Loading...
            </div>
          )}

          {suggestions.map((city) => (
            <div
              key={city.formatted}
              className="
                px-3
                py-2
                text-sm
                cursor-pointer
                text-foreground
                hover:bg-muted
                transition
              "
              onClick={() => {
                // 👇 TAKE ONLY FIRST VALUE BEFORE COMMA
                const cityName = city.formatted.split(",")[0].trim();

                setQuery(cityName);
                setSelectedCity(cityName);
                setSuggestions([]);

                onSelect(cityName); // send ONLY city name to parent
              }}
            >
              {city.formatted}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
