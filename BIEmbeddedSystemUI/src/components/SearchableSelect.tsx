import React, { useState } from "react";
import {
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    ListSubheader,
} from "@mui/material";

export interface Option {
    id: string;
    name: string;
}

interface SearchableSelectProps {
    label: string;
    options: Option[];
    value: string;
    onChange: (value: string) => void;
}

const SearchableSelect: React.FC<SearchableSelectProps> = ({
    label,
    options,
    value,
    onChange,
}) => {
    const [search, setSearch] = useState("");

    // Filter options based on search text
    const filteredOptions = options.filter((opt) =>
        opt.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <FormControl fullWidth variant="outlined">
            <InputLabel id={`${label}-select-label`}>{label}</InputLabel>
            <Select
                labelId={`${label}-select-label`}
                id={`${label}-select`}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                label={label}
                MenuProps={{ autoFocus: false }}
            >
                {/* Search box */}
                <ListSubheader>
                    <TextField
                        size="small"
                        autoFocus
                        placeholder={`Search ${label}...`}
                        fullWidth
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key !== "Escape") e.stopPropagation();
                        }}
                    />
                </ListSubheader>

                {/* Render filtered options */}
                {filteredOptions.map((opt) => (
                    <MenuItem key={opt.id} value={opt.id}>
                        {opt.name}
                    </MenuItem>
                ))}

                {filteredOptions.length === 0 && (
                    <MenuItem disabled>No results found</MenuItem>
                )}
            </Select>
        </FormControl>

    );
};

export default SearchableSelect;
