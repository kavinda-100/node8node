"use client";

import React from "react";
import { PAGINATION } from "@/configs/constants";

interface UseEntitySearchProps<
  T extends {
    search: string;
    page: number;
  },
> {
  params: T;
  setParams: (params: T) => void;
  debounceMs?: number;
}

export function useEntitySearch<T extends { search: string; page: number }>({
  params,
  setParams,
  debounceMs = 500,
}: UseEntitySearchProps<T>) {
  const [searchValue, setSearchValue] = React.useState(params.search);
  const [previousSearch, setPreviousSearch] = React.useState(params.search);

  // An external search change (such as browser navigation) replaces the draft.
  if (previousSearch !== params.search) {
    setPreviousSearch(params.search);
    setSearchValue(params.search);
  }

  React.useEffect(() => {
    if (previousSearch !== params.search || searchValue === params.search) {
      return;
    }

    const timer = setTimeout(() => {
      setParams({
        ...params,
        search: searchValue,
        page: PAGINATION.DEFAULT_PAGE_NUMBER,
      });
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [debounceMs, params, previousSearch, searchValue, setParams]);

  return {
    searchValue,
    onSearchChange: setSearchValue,
  };
}
