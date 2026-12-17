import React, { useState, useEffect, useRef } from 'react';

interface City {
    nom: string;
    code: string; // INSEE code
    codesPostaux: string[];
    codeDepartement: string;
    departement?: {
        nom: string;
        code: string;
    };
    centre?: {
        type: 'Point';
        coordinates: [number, number]; // [longitude, latitude]
    };
}

interface Location {
    city: string;
    zipCode: string;
    department: string; // store department code (e.g. "971") or name, generally code + name is better but let's stick to name for display or code for filtering
    departmentName?: string;
    latitude?: number;
    longitude?: number;
}

interface LocationAutocompleteProps {
    onSelect: (location: Location) => void;
    onClear?: () => void;
    initialValue?: string; // e.g. "Pointe-à-Pitre (97110)"
    value?: string; // Optional controlled display value
    placeholder?: string;
    className?: string;
}

const LocationAutocomplete: React.FC<LocationAutocompleteProps> = ({ onSelect, onClear, initialValue = '', value, placeholder = "Ville ou Code postal...", className }) => {
    const [query, setQuery] = useState(value !== undefined ? value : initialValue);
    const [suggestions, setSuggestions] = useState<City[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const lastSelectedRef = useRef<string>(value !== undefined ? value : initialValue);

    // Sync internal query when controlled value changes from parent (e.g., reset or header selection)
    useEffect(() => {
        if (value !== undefined && value !== lastSelectedRef.current) {
            setQuery(value);
            lastSelectedRef.current = value;
            setIsOpen(false);
            setSuggestions([]);
        }
    }, [value]);

    // Close suggestions on click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    useEffect(() => {
        // Don't re-search if query matches the already selected or initial value
        if (query === lastSelectedRef.current && query !== '') return;
        if (query === initialValue && initialValue !== '') return;

        if (query.length < 2) {
            setSuggestions([]);
            return;
        }

        const timer = setTimeout(async () => {
            try {
                const trimmed = query.trim();
                const isPostalCode = /^\d{2,5}$/.test(trimmed);
                const param = isPostalCode
                    ? `codePostal=${encodeURIComponent(trimmed)}`
                    : `nom=${encodeURIComponent(trimmed)}`;
                const response = await fetch(`https://geo.api.gouv.fr/communes?${param}&fields=nom,code,codesPostaux,codeDepartement,departement,centre&boost=population&limit=5`);
                if (response.ok) {
                    const data = await response.json();
                    setSuggestions(data);
                    setIsOpen(true);
                }
            } catch (error) {
                console.error("Error fetching location suggestions:", error);
            }
        }, 200); // 200ms debounce for snappy autocomplete

        return () => clearTimeout(timer);
    }, [query, initialValue]);

    const handleSelect = (city: City) => {
        const zipCode = city.codesPostaux[0]; // Take primary zip code
        // API Geo returns 'departement' object if requested in fields
        const departmentName = city.departement ? city.departement.nom : city.codeDepartement;

        // Format display string
        const displayString = `${city.nom} (${zipCode})`;
        lastSelectedRef.current = displayString;
        setQuery(displayString);
        setIsOpen(false);

        const coords = city.centre?.coordinates;
        onSelect({
            city: city.nom,
            zipCode: zipCode,
            department: departmentName || city.codeDepartement, // Fallback
            departmentName: departmentName,
            longitude: coords ? coords[0] : undefined,
            latitude: coords ? coords[1] : undefined,
        });
    };

    const handleClear = () => {
        lastSelectedRef.current = '';
        setQuery('');
        setSuggestions([]);
        setIsOpen(false);
        if (onClear) {
            onClear();
        }
    };

    return (
        <div ref={wrapperRef} className={`relative ${className || ''}`}>
            <div className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        const nextVal = e.target.value;
                        setQuery(nextVal);
                        if (nextVal === '' && onClear) {
                            lastSelectedRef.current = '';
                            onClear();
                        }
                    }}
                    placeholder={placeholder}
                    className="w-full px-4 py-3 pr-10 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 text-gray-900"
                    autoComplete="off"
                />
                {query && onClear && (
                    <button
                        type="button"
                        onClick={handleClear}
                        aria-label="Effacer la localisation"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 text-sm"
                    >
                        ✕
                    </button>
                )}
            </div>

            {isOpen && suggestions.length > 0 && (
                <ul className="absolute z-50 w-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg max-h-60 overflow-auto">
                    {suggestions.map((city) => (
                        <li
                            key={`${city.code}-${city.codesPostaux[0]}`}
                            onClick={() => handleSelect(city)}
                            className="px-4 py-2 hover:bg-teal-50 cursor-pointer flex flex-col border-b border-gray-50 last:border-0"
                        >
                            <span className="font-medium text-gray-900">{city.nom}</span>
                            <span className="text-xs text-gray-500">
                                {city.codesPostaux[0]} - {city.departement?.nom || city.codeDepartement}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default LocationAutocomplete;
