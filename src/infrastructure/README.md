# infrastructure

Everything that talks to the outside world on behalf of the domain: storage, and loading the
data that ships with the app. Features use it through the repositories, which they get from
`useDependencies()`; they never touch storage directly.

| Directory                      | Purpose                                                               |
| ------------------------------ | --------------------------------------------------------------------- |
| [storage/](storage/)           | Storage backends behind the `KeyValueStore` interface, and migrations |
| [repositories/](repositories/) | Load and save tracks, dance steps and choreographies                  |
| [built-in/](built-in/)         | Loads and checks the static files in [src/built-in/](../built-in/)    |
