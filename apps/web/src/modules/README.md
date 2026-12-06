# Web modules

The app follows the domain module layout used by `bc/byondcloud-frontend-v2`:

```text
modules/<domain>/
  components/   # domain-specific reusable Vue components
  composables/  # view and interaction logic
  pages/        # route-level screens
  services/     # API calls for the domain
  store/        # Pinia state for the domain, when state is shared
  types/        # domain data contracts
  routes.ts     # module-owned route records
  index.ts      # public module exports
```

`core` owns authentication, the API client, route guards, and the authenticated app shell. `dashboard` is the first complete feature module and demonstrates the component, composable, service, store, type, and route layers. Every feature module has the same layer folders ready; the smaller screens currently only need their page and route files, so add domain code to those layers as each workflow is implemented.
