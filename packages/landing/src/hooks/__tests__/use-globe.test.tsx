import { fireEvent, render, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('three', () => {
  class Scene {
    children: unknown[] = [];
    add(...items: unknown[]) {
      this.children.push(...items);
    }
  }

  class PerspectiveCamera {
    aspect: number;
    position = { z: 0 };
    updateProjectionMatrix = vi.fn();

    constructor(_fov: number, aspect: number) {
      this.aspect = aspect;
    }
  }

  class WebGLRenderer {
    domElement: HTMLCanvasElement;
    setSize = vi.fn();
    setPixelRatio = vi.fn();
    render = vi.fn();
    dispose = vi.fn();

    constructor() {
      this.domElement = document.createElement('canvas');
    }
  }

  class Group {
    children: unknown[] = [];
    rotation = { x: 0, y: 0 };
    add(...items: unknown[]) {
      this.children.push(...items);
    }
  }

  class BufferGeometry {
    setAttribute = vi.fn();
    dispose = vi.fn();
  }

  class Float32BufferAttribute {
    constructor(
      public values: number[],
      public size: number,
    ) {}
  }

  class PointsMaterial {
    dispose = vi.fn();
  }

  class MeshBasicMaterial {
    dispose = vi.fn();
  }

  class Points {
    constructor(
      public geometry: unknown,
      public material: unknown,
    ) {}
  }

  class Mesh {
    scale = { setScalar: vi.fn() };
    constructor(
      public geometry: unknown,
      public material: unknown,
    ) {}
  }

  class SphereGeometry {
    dispose = vi.fn();
  }

  return {
    Scene,
    PerspectiveCamera,
    WebGLRenderer,
    Group,
    BufferGeometry,
    Float32BufferAttribute,
    PointsMaterial,
    MeshBasicMaterial,
    Points,
    Mesh,
    SphereGeometry,
    AdditiveBlending: 2,
    BackSide: 1,
  };
});

vi.mock('three/examples/jsm/controls/OrbitControls.js', () => ({
  OrbitControls: class {
    enableDamping = false;
    dampingFactor = 0;
    autoRotate = false;
    autoRotateSpeed = 0;
    update = vi.fn();
    dispose = vi.fn();
  },
}));

import { useGlobe } from '../use-globe';

const GlobeHarness = () => {
  const { containerRef } = useGlobe();
  return <div data-testid='globe' ref={containerRef} />;
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useGlobe', () => {
  it('initializes, animates, responds to keyboard/resize, and cleans up', async () => {
    const requestAnimationFrameMock = vi.fn(() => 42);
    const cancelAnimationFrameMock = vi.fn();
    vi.stubGlobal('requestAnimationFrame', requestAnimationFrameMock);
    vi.stubGlobal('cancelAnimationFrame', cancelAnimationFrameMock);

    const { getByTestId, unmount } = render(<GlobeHarness />);
    const container = getByTestId('globe');

    await waitFor(() => expect(container.querySelector('canvas')).toBeTruthy());
    expect(requestAnimationFrameMock).toHaveBeenCalled();

    for (const key of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'x']) {
      fireEvent.keyDown(window, { key });
    }
    window.dispatchEvent(new Event('resize'));

    unmount();
    expect(cancelAnimationFrameMock).toHaveBeenCalledWith(42);
    expect(container.querySelector('canvas')).toBeNull();
  });

  it('does nothing before the container ref is attached', () => {
    const { result } = renderHook(() => useGlobe());
    expect(result.current.containerRef.current).toBeNull();
  });
});
