defmodule CodebroBeam.Application do
  @moduledoc false

  use Application

  @impl true
  def start(_type, _args) do
    children = [
      CodebroBeam
    ]

    opts = [strategy: :one_for_one, name: CodebroBeam.Supervisor]
    Supervisor.start_link(children, opts)
  end
end