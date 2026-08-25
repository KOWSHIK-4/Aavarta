import { useState, useEffect } from 'react';
import * as topojson from 'topojson-client';
import type { GeometryCollection } from 'topojson-specification';

type GeoJsonFeature = {
  type: 'Feature';
  geometry: {
    type: string;
    coordinates: number[][][] | number[][][][];
  };
  properties: Record<string, unknown>;
};

type GeoJsonFeatureCollection = {
  type: 'FeatureCollection';
  features: GeoJsonFeature[];
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TopoJsonData = any;

export type BoundaryPolygon = [number, number][];

const COUNTRY_BORDERS_URL =
  'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

const INDIA_STATES_URL =
  'https://cdn.jsdelivr.net/gh/udit-001/india-maps-data@2884453/topojson/india.json';

function extractPolygons(geojson: GeoJsonFeatureCollection): BoundaryPolygon[] {
  const polygons: BoundaryPolygon[] = [];
  for (const feature of geojson.features) {
    const geom = feature.geometry;
    if (geom.type === 'Polygon') {
      const rings = geom.coordinates as number[][][];
      for (const ring of rings) {
        const coords: [number, number][] = ring.map(
          (c) => [c[1], c[0]] as [number, number]
        );
        polygons.push(coords);
      }
    } else if (geom.type === 'MultiPolygon') {
      const polys = geom.coordinates as number[][][][];
      for (const poly of polys) {
        for (const ring of poly) {
          const coords: [number, number][] = ring.map(
            (c) => [c[1], c[0]] as [number, number]
          );
          polygons.push(coords);
        }
      }
    }
  }
  return polygons;
}

function extractIndiaStatesMesh(topo: TopoJsonData): BoundaryPolygon[] {
  const objects = topo.objects as Record<string, GeometryCollection>;
  const districtObj = objects.districts;
  if (!districtObj) return [];

  // topojson.mesh returns a GeoJSON geometry (LineString or MultiLineString)
  // representing boundaries where the filter returns true
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const meshGeo = topojson.mesh(topo, districtObj, (a, b) => {
    const pa = (a as unknown as GeoJsonFeature).properties;
    const pb = (b as unknown as GeoJsonFeature).properties;
    return (pa?.st_nm as string) !== (pb?.st_nm as string);
  }) as { type: string; coordinates: unknown };

  const polygons: BoundaryPolygon[] = [];

  if (meshGeo.type === 'LineString') {
    const coords = meshGeo.coordinates as number[][];
    polygons.push(coords.map((c) => [c[1], c[0]] as [number, number]));
  } else if (meshGeo.type === 'MultiLineString') {
    const lines = meshGeo.coordinates as number[][][];
    for (const line of lines) {
      polygons.push(line.map((c) => [c[1], c[0]] as [number, number]));
    }
  }
  return polygons;
}

export function useCountryBorders(): BoundaryPolygon[] {
  const [borders, setBorders] = useState<BoundaryPolygon[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(COUNTRY_BORDERS_URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const topo: TopoJsonData = await res.json();
        const geojson = topojson.feature(
          topo,
          topo.objects.countries
        ) as unknown as GeoJsonFeatureCollection;
        if (!cancelled) setBorders(extractPolygons(geojson));
      } catch (err) {
        console.warn('Failed to load country borders:', err);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return borders;
}

export function useIndiaStates(): BoundaryPolygon[] {
  const [states, setStates] = useState<BoundaryPolygon[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(INDIA_STATES_URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const topo: TopoJsonData = await res.json();
        if (!cancelled) setStates(extractIndiaStatesMesh(topo));
      } catch (err) {
        console.warn('Failed to load India states:', err);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return states;
}
